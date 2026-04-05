import { PantryItemSource } from '@prisma/client';
import { prisma } from '@/lib/db';
import { createPantryItem, consumePantryItem, findPantryItemsByName, listPantryItems, removePantryItem } from '@/lib/inventory';
import { getRecommendations } from '@/lib/recommendations';
import type { ParsedChatAction } from '@/types/chat';

export function parseChatMessage(message: string): ParsedChatAction {
  const raw = message.trim();
  const lower = raw.toLowerCase();

  const addMatch = lower.match(/^(add|got|bought)\s+(?:(\d+(?:\.\d+)?)\s+)?(?:(\w+)\s+of\s+)?(.+)$/i);
  if (addMatch) {
    return {
      intent: 'add_item',
      quantityValue: addMatch[2] ? Number(addMatch[2]) : undefined,
      quantityUnit: addMatch[3] || undefined,
      itemName: addMatch[4],
      raw,
    };
  }

  const consumeMatch = lower.match(/^(consume|used|opened|finished)\s+(.+)$/i);
  if (consumeMatch) {
    return { intent: 'consume_item', itemName: consumeMatch[2], raw };
  }

  const removeMatch = lower.match(/^(remove|discard|throw out)\s+(.+)$/i);
  if (removeMatch) {
    return { intent: 'remove_item', itemName: removeMatch[2], raw };
  }

  if (lower.includes('low stock') || lower.includes('running low') || lower.includes('what am i low on')) {
    return { intent: 'low_stock', raw };
  }

  if (lower.includes('expiring') || lower.includes('use soon')) {
    return { intent: 'expiring_soon', raw };
  }

  if (lower.includes('what can i make') || lower.includes('meal') || lower.includes('cook')) {
    return { intent: 'meal_suggestion', raw };
  }

  if (lower.includes('shopping')) {
    return { intent: 'shopping_suggestion', raw };
  }

  if (lower.includes('what do i have') || lower.includes('inventory') || lower.includes('list items')) {
    return { intent: 'list_inventory', raw };
  }

  return { intent: 'unknown', raw };
}

export async function handleChatMessage({
  householdId,
  userId,
  message,
}: {
  householdId: string;
  userId?: string | null;
  message: string;
}) {
  const parsed = parseChatMessage(message);

  await prisma.chatMessage.create({
    data: {
      householdId,
      userId: userId ?? null,
      role: 'user',
      content: message,
      intent: parsed.intent,
      parsedActionJson: parsed,
    },
  });

  const reply = await executeParsedAction(householdId, userId ?? null, parsed);

  await prisma.chatMessage.create({
    data: {
      householdId,
      userId: userId ?? null,
      role: 'assistant',
      content: reply,
      intent: parsed.intent,
      parsedActionJson: parsed,
    },
  });

  return { parsed, reply };
}

async function executeParsedAction(householdId: string, userId: string | null, parsed: ParsedChatAction) {
  switch (parsed.intent) {
    case 'add_item': {
      if (!parsed.itemName) return 'Tell me what to add.';
      const created = await createPantryItem({
        householdId,
        actorUserId: userId,
        source: PantryItemSource.chat,
        displayName: parsed.itemName,
        quantityValue: parsed.quantityValue,
        quantityUnit: parsed.quantityUnit,
      });
      return `Added ${created.displayName}${created.quantityValue ? ` (${created.quantityValue}${created.quantityUnit ? ` ${created.quantityUnit}` : ''})` : ''}.`;
    }
    case 'consume_item': {
      if (!parsed.itemName) return 'Which item did you use?';
      const matches = await findPantryItemsByName(householdId, parsed.itemName);
      if (matches.length === 0) return `I couldn't find ${parsed.itemName}.`;
      if (matches.length > 1) return `I found multiple matches for ${parsed.itemName}. Be more specific.`;
      const updated = await consumePantryItem(matches[0].id, householdId, 1, userId, PantryItemSource.chat);
      return updated.status === 'consumed' ? `Marked ${updated.displayName} as consumed.` : `Updated ${updated.displayName} to ${updated.quantityValue ?? 'unknown'} ${updated.quantityUnit ?? ''}.`;
    }
    case 'remove_item': {
      if (!parsed.itemName) return 'Which item should I remove?';
      const matches = await findPantryItemsByName(householdId, parsed.itemName);
      if (matches.length === 0) return `I couldn't find ${parsed.itemName}.`;
      if (matches.length > 1) return `I found multiple matches for ${parsed.itemName}. Be more specific.`;
      await removePantryItem(matches[0].id, householdId, userId, PantryItemSource.chat);
      return `Removed ${matches[0].displayName} from active inventory.`;
    }
    case 'list_inventory': {
      const items = await listPantryItems(householdId);
      if (!items.length) return 'Inventory is empty.';
      return `You have: ${items.slice(0, 12).map((item) => item.displayName).join(', ')}.`;
    }
    case 'low_stock': {
      const recs = await getRecommendations(householdId);
      if (!recs.lowStock.length) return 'Nothing is flagged low right now.';
      return `Low stock: ${recs.lowStock.map((item) => item.displayName).join(', ')}.`;
    }
    case 'expiring_soon': {
      const recs = await getRecommendations(householdId);
      if (!recs.useSoon.length) return 'Nothing urgent is expiring soon.';
      return `Use soon: ${recs.useSoon.map((item) => item.displayName).join(', ')}.`;
    }
    case 'meal_suggestion': {
      const recs = await getRecommendations(householdId);
      if (!recs.meals.length) return 'Not enough pantry context for a solid meal suggestion yet.';
      return `Try: ${recs.meals.map((meal) => meal.name).join('; ')}.`;
    }
    case 'shopping_suggestion': {
      const recs = await getRecommendations(householdId);
      if (!recs.shopping.length) return 'No obvious shopping suggestions right now.';
      return `Shopping ideas: ${recs.shopping.join(', ')}.`;
    }
    default:
      return 'I can add items, mark things used, remove items, list inventory, and answer low-stock or meal questions.';
  }
}
