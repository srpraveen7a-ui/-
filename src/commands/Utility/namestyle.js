import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, Routes } from 'discord.js';
import { successEmbed } from '../../utils/embeds.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { replyUserError, ErrorTypes } from '../../utils/errorHandler.js';

// Discord's "Display Name Styles". These fields are not in the public API docs,
// so the IDs can change and Discord can stop accepting them for bots.
const FONTS = {
    'Default': 11,
    'Bangers': 1,
    'BioRhyme': 2,
    'Cherry Bomb': 3,
    'Chicle': 4,
    'Compagnon': 5,
    'MuseoModerno': 6,
    'Néo-Castel': 7,
    'Pixelify': 8,
    'Ribes': 9,
    'Sinistre': 10,
    'Zilla Slab': 12,
};

const EFFECTS = { Solid: 1, Gradient: 2, Neon: 3, Toon: 4, Pop: 5 };

const DEFAULT_COLOR = '#5865F2';

const toChoices = (map) => Object.entries(map).map(([name, value]) => ({ name, value }));

function parseColor(input) {
    const match = /^#?([0-9a-f]{6})$/i.exec(input.trim());
    return match ? parseInt(match[1], 16) : null;
}

export default {
    data: new SlashCommandBuilder()
        .setName('namestyle')
        .setDescription("Change the font of the bot's name in this server")
        .addSubcommand((sub) =>
            sub
                .setName('set')
                .setDescription("Give the bot's name a Nitro font")
                .addIntegerOption((option) =>
                    option.setName('font').setDescription('Font').setRequired(true).addChoices(...toChoices(FONTS)),
                )
                .addIntegerOption((option) =>
                    option.setName('effect').setDescription('Effect (default: Solid)').addChoices(...toChoices(EFFECTS)),
                )
                .addStringOption((option) =>
                    option.setName('color').setDescription('Hex color, e.g. #FF66CC'),
                )
                .addStringOption((option) =>
                    option.setName('color2').setDescription('Second hex color, for the Gradient effect'),
                ),
        )
        .addSubcommand((sub) =>
            sub.setName('reset').setDescription("Put the bot's name back to normal"),
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .setDMPermission(false),

    async execute(interaction) {
        const deferred = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
        if (!deferred) return;

        if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
            return replyUserError(interaction, {
                type: ErrorTypes.PERMISSION,
                message: 'You need the Manage Server permission to use this.',
            });
        }

        const reset = interaction.options.getSubcommand() === 'reset';
        let body = { display_name_font_id: null, display_name_effect_id: null, display_name_colors: null };

        if (!reset) {
            const effect = interaction.options.getInteger('effect') ?? EFFECTS.Solid;
            const inputs = [interaction.options.getString('color') ?? DEFAULT_COLOR];
            if (effect === EFFECTS.Gradient) {
                inputs.push(interaction.options.getString('color2') ?? '#EB459E');
            }

            const colors = inputs.map(parseColor);
            if (colors.includes(null)) {
                return replyUserError(interaction, {
                    type: ErrorTypes.VALIDATION,
                    message: 'Colors must be 6-digit hex codes, like `#FF66CC`.',
                });
            }

            body = {
                display_name_font_id: interaction.options.getInteger('font'),
                display_name_effect_id: effect,
                display_name_colors: colors,
            };
        }

        try {
            await interaction.client.rest.patch(Routes.guildMember(interaction.guildId, '@me'), { body });
        } catch (error) {
            logger.warn('Discord rejected the bot name style', {
                guildId: interaction.guildId,
                status: error.status,
                error: error.message,
            });
            return replyUserError(interaction, {
                type: ErrorTypes.UNKNOWN,
                message: `Discord rejected the name style: ${error.message}`,
            });
        }

        await InteractionHelper.safeEditReply(interaction, {
            embeds: [
                successEmbed(
                    reset ? 'Name Style Reset' : 'Name Style Updated',
                    reset
                        ? "My name is back to normal in this server."
                        : "Discord accepted the new style. Reload Discord if you don't see it yet.",
                ),
            ],
        });
    },
};
