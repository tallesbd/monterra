// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconSymbolName = keyof typeof MAPPING;

/**
 * SF Symbols to Material Icons mappings for ManualLuxo app.
 */
const MAPPING = {
  // Tab bar icons
  "house.fill": "home",
  "book.fill": "menu-book",
  "wrench.and.screwdriver.fill": "build",
  "doc.text.fill": "description",
  "person.fill": "person",
  
  // Navigation icons
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "chevron.down": "expand-more",
  "chevron.up": "expand-less",
  "xmark": "close",
  "plus": "add",
  "minus": "remove",
  
  // Action icons
  "magnifyingglass": "search",
  "bell.fill": "notifications",
  "bell.badge.fill": "notifications-active",
  "camera.fill": "photo-camera",
  "photo.fill": "photo",
  "paperplane.fill": "send",
  "square.and.arrow.up": "share",
  "arrow.down.circle.fill": "download",
  "checkmark.circle.fill": "check-circle",
  "exclamationmark.triangle.fill": "warning",
  "exclamationmark.circle.fill": "error",
  "info.circle.fill": "info",
  "star.fill": "star",
  "star": "star-border",
  "heart.fill": "favorite",
  "heart": "favorite-border",
  "trash.fill": "delete",
  "pencil": "edit",
  "gear": "settings",
  "phone.fill": "phone",
  "envelope.fill": "email",
  "location.fill": "location-on",
  "clock.fill": "schedule",
  "calendar": "event",
  
  // Status icons
  "checkmark": "check",
  "xmark.circle.fill": "cancel",
  "hourglass": "hourglass-empty",
  "arrow.clockwise": "refresh",
  
  // Category icons
  "drop.fill": "water-drop",
  "bolt.fill": "bolt",
  "paintbrush.fill": "brush",
  "hammer.fill": "construction",
  "thermometer": "thermostat",
  "wind": "air",
  "flame.fill": "local-fire-department",
  "lock.fill": "lock",
  "shield.fill": "security",
  "doc.badge.clock.fill": "history",
  "signature": "draw",
  
  // Misc
  "chevron.left.forwardslash.chevron.right": "code",
  "ellipsis": "more-horiz",
  "line.3.horizontal": "menu",
  "qrcode": "qr-code",
  "building.2.fill": "apartment",
  "person.2.fill": "people",
  "folder.fill": "folder",
  "doc.fill": "article",
  "questionmark.circle": "help",
  "lightbulb": "lightbulb",
  "lightbulb.fill": "lightbulb",
  
  // Technician AT module icons
  "chart.bar.fill": "bar-chart",
  "doc.badge.plus": "note-add",
  "exclamationmark.octagon.fill": "report",
  "xmark.octagon.fill": "dangerous",
  "umbrella.fill": "umbrella",
  "ellipsis.circle.fill": "more-horiz",
  "checkmark.seal.fill": "verified",
  "xmark.seal.fill": "gpp-bad",
  "rectangle.portrait.and.arrow.right": "logout",
  "arrow.triangle.2.circlepath": "sync",
  "play.fill": "play-arrow",
  "plus.circle.fill": "add-circle",
  "tag.fill": "label",
  "link": "link",
  "arrow.up.arrow.down": "swap-vert",
  
  // Digital signature icons
  "lock.shield.fill": "verified-user",
  "signature.fill": "draw",
  "doc.badge.checkmark": "task",
  "qrcode.viewfinder": "qr-code-scanner",
  
  // WhatsApp & Communication
  "message.fill": "message",
  "bubble.left.and.bubble.right.fill": "forum",
  "paperclip": "attach-file",
  
  // Dashboard & Analytics
  "chart.pie.fill": "pie-chart",
  "chart.line.uptrend.xyaxis": "trending-up",
  "building.columns.fill": "account-balance",
  "person.3.fill": "groups",
  
  // Web/PWA
  "globe": "language",
  "desktopcomputer": "computer",
  "iphone": "smartphone",
  "wifi": "wifi",
  "wifi.slash": "wifi-off",
  
  // Builder module icons
  "doc.text.image": "receipt-long",
  "list.bullet.clipboard.fill": "assignment",
  "checkmark.shield.fill": "verified-user",
  "newspaper.fill": "article",
  "doc.richtext.fill": "auto-stories",
  "rectangle.stack.fill": "layers",
  
  // Admin & Access icons
  "person.badge.plus": "person-add",
  "square.and.arrow.down.fill": "download",
  "gearshape.fill": "settings",
  "line.3.horizontal.decrease": "filter-list",
} as Record<string, ComponentProps<typeof MaterialIcons>["name"]>;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}

export type { IconSymbolName };
