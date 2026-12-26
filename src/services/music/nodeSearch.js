// Public Lavalink nodes often accept a websocket but fail REST requests. Riffy's
// default picks the node with the fewest *successful* calls, so a node that always
// fails is picked forever. Ask every connected node and use the first that answers.

const SEARCH_TIMEOUT_MS = 5_000;
const FALLBACK_PLATFORM = 'scsearch';

async function searchNode(riffy, node, request) {
    let timer;
    try {
        const result = await Promise.race([
            riffy.resolve({ ...request, node }),
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error(`${node.name}: search timed out`)), SEARCH_TIMEOUT_MS);
            }),
        ]);
        if (!result.tracks?.length) {
            throw new Error(`${node.name}: ${result.loadType}`);
        }
        return { result, node };
    } finally {
        clearTimeout(timer);
    }
}

/** Resolves to `{ result, node }`, or `null` when no node returned a track. */
export async function searchAcrossNodes(riffy, query, requester) {
    const nodes = [...riffy.nodeMap.values()].filter((node) => node.connected);
    const platforms = /^https?:\/\//.test(query) ? [undefined] : [undefined, FALLBACK_PLATFORM];

    for (const source of platforms) {
        try {
            return await Promise.any(
                nodes.map((node) => searchNode(riffy, node, { query, requester, source })),
            );
        } catch {
            // Every node failed for this platform; try the next one.
        }
    }

    return null;
}

/** Moves an idle player off a node that may be broken onto one that just answered. */
export async function moveIdlePlayer(player, node) {
    if (player.node === node || player.current || player.playing || player.paused) {
        return;
    }

    player.node.rest.destroyPlayer(player.guildId).catch(() => {});
    player.node = node;

    const { sessionId, endpoint, token } = player.connection.voice;
    // Without credentials yet, Riffy sends them to the new node when they arrive.
    if (sessionId && endpoint && token) {
        await node.rest.updatePlayer({
            guildId: player.guildId,
            data: { voice: { sessionId, endpoint, token, channelId: player.voiceChannel } },
        });
    }
}
