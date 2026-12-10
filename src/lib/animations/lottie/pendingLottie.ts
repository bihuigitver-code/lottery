import {
  anim1D,
  anim2D,
  nullLayer,
  shapeEllipse,
  shapeFill,
  shapeGroup,
  shapeLayer,
  shapePath,
  shapeRect,
  shapeStroke,
} from "./lottieBuilder";

const OP = 180;

export const pendingCharacterLottie = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: OP,
  w: 320,
  h: 320,
  nm: "PendingCuriousCharacter",
  ddd: 0,
  assets: [],
  layers: [
    // 1. Floating Golden Sparks
    shapeLayer(
      1,
      "GoldenOrb1",
      [
        shapeGroup("Orb", [
          shapeEllipse("Dot", 0, 0, 10, 10),
          shapeFill("Fill", "#FBBF24"),
        ]),
      ],
      {
        o: anim1D([
          { t: 0, v: 35 },
          { t: 90, v: 95 },
          { t: 180, v: 35 },
        ]),
        r: { a: 0, k: 0 },
        p: anim2D([
          { t: 0, x: 74, y: 84 },
          { t: 90, x: 64, y: 66 },
          { t: 180, x: 74, y: 84 },
        ]),
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),
    shapeLayer(
      2,
      "GoldenOrb2",
      [
        shapeGroup("Orb", [
          shapeEllipse("Dot", 0, 0, 8, 8),
          shapeFill("Fill", "#A78BFA"),
        ]),
      ],
      {
        o: anim1D([
          { t: 0, v: 85 },
          { t: 90, v: 35 },
          { t: 180, v: 85 },
        ]),
        r: { a: 0, k: 0 },
        p: anim2D([
          { t: 0, x: 244, y: 74 },
          { t: 90, x: 256, y: 92 },
          { t: 180, x: 244, y: 74 },
        ]),
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 2. Ground Shadow
    shapeLayer(
      3,
      "GroundShadow",
      [
        shapeGroup("Shadow", [
          shapeEllipse("ShadowEllipse", 0, 0, 104, 16),
          shapeFill("Fill", "#020617", 45),
        ]),
      ],
      {
        o: { a: 0, k: 55 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [160, 284, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 3. Body Root (Subtle anticipation breathing sway)
    nullLayer(
      10,
      "BodyRoot",
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: -2 },
          { t: 90, v: 2 },
          { t: 180, v: -2 },
        ]),
        p: anim2D([
          { t: 0, x: 160, y: 206 },
          { t: 45, x: 160, y: 201 },
          { t: 90, x: 160, y: 206 },
          { t: 135, x: 160, y: 201 },
          { t: 180, x: 160, y: 206 },
        ]),
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 4. Legs & Shoes
    shapeLayer(
      11,
      "Legs",
      [
        shapeGroup("LeftLeg", [
          shapePath("LegPath", [[-15, 22], [-17, 64]], false),
          shapeStroke("Stroke", "#1E293B", 16),
        ]),
        shapeGroup("RightLeg", [
          shapePath("LegPath", [[15, 22], [17, 64]], false),
          shapeStroke("Stroke", "#1E293B", 16),
        ]),
        shapeGroup("LeftShoe", [
          shapeRect("Shoe", -19, 70, 25, 11, 5),
          shapeFill("Fill", "#6366F1"),
        ]),
        shapeGroup("RightShoe", [
          shapeRect("Shoe", 19, 70, 25, 11, 5),
          shapeFill("Fill", "#6366F1"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 0, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 5. Left Arm holding Mystery Lottery Ticket
    shapeLayer(
      12,
      "LeftArmTicket",
      [
        shapeGroup("Arm", [
          shapePath("ArmPath", [[0, 0], [-24, 12], [-42, -6]], false),
          shapeStroke("Sleeve", "#4F46E5", 15),
        ]),
        shapeGroup("MysteryTicket", [
          shapeRect("TicketCard", -58, -18, 38, 24, 4),
          shapeFill("TicketBg", "#FBBF24"),
          shapeRect("TicketStripe", -58, -18, 32, 18, 2),
          shapeStroke("TicketBorder", "#FEF3C7", 1.8),
          shapeEllipse("Seal", -58, -18, 9, 9),
          shapeFill("SealFill", "#312E81"),
        ]),
        shapeGroup("Hand", [
          shapeEllipse("Palm", -42, -8, 14, 14),
          shapeFill("Skin", "#F4C7A1"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: -6 },
          { t: 90, v: 6 },
          { t: 180, v: -6 },
        ]),
        p: { a: 0, k: [-30, -32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 6. Right Arm holding Golden Pocket Clock
    shapeLayer(
      13,
      "RightArmClock",
      [
        shapeGroup("Arm", [
          shapePath("ArmPath", [[0, 0], [24, 10], [38, -16]], false),
          shapeStroke("Sleeve", "#4F46E5", 15),
        ]),
        shapeGroup("Clock", [
          shapeEllipse("Rim", 48, -32, 28, 28),
          shapeFill("RimFill", "#F59E0B"),
          shapeEllipse("Dial", 48, -32, 21, 21),
          shapeFill("DialFill", "#EEF2FF"),
          shapePath("HourHand", [[48, -32], [48, -39]], false),
          shapeStroke("HourStroke", "#312E81", 2.4),
          shapePath("MinHand", [[48, -32], [54, -32]], false),
          shapeStroke("MinStroke", "#6366F1", 2),
        ]),
        shapeGroup("Hand", [
          shapeEllipse("Palm", 38, -18, 14, 14),
          shapeFill("Skin", "#F4C7A1"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: 4 },
          { t: 90, v: -10 },
          { t: 180, v: 4 },
        ]),
        p: { a: 0, k: [30, -32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 7. Torso / Sleek Indigo Sweater
    shapeLayer(
      14,
      "Torso",
      [
        shapeGroup("Sweater", [
          shapeRect("TorsoRect", 0, -10, 68, 72, 20),
          shapeFill("SweaterFill", "#4338CA"),
        ]),
        shapeGroup("Collar", [
          shapeEllipse("CollarArc", 0, -42, 28, 12),
          shapeFill("CollarFill", "#818CF8"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 0, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 8. Curious Tilted Head + Blinking Eyes
    shapeLayer(
      15,
      "Head",
      [
        shapeGroup("Neck", [
          shapeRect("NeckRect", 0, -50, 18, 22, 6),
          shapeFill("Skin", "#EAB68D"),
        ]),
        shapeGroup("BackHair", [
          shapeEllipse("HairBack", 0, -96, 68, 66),
          shapeFill("HairColor", "#1E1B4B"),
        ]),
        shapeGroup("Ears", [
          shapeEllipse("EarL", -32, -84, 10, 14),
          shapeEllipse("EarR", 32, -84, 10, 14),
          shapeFill("Skin", "#EAB68D"),
        ]),
        shapeGroup("Face", [
          shapeEllipse("HeadBase", 0, -86, 60, 64),
          shapeFill("Skin", "#F4C7A1"),
        ]),
        shapeGroup("FrontHair", [
          shapePath(
            "HairWave",
            [[-32, -96], [-22, -121], [6, -124], [31, -110], [28, -92], [8, -105], [-16, -102]],
            true
          ),
          shapeFill("HairColor", "#1E1B4B"),
        ]),
        // Curious Eyes looking slightly toward the clock
        shapeGroup("Eyes", [
          shapeEllipse("EyeL", -10, -84, 6.5, 8),
          shapeEllipse("EyeR", 14, -84, 6.5, 8),
          shapeFill("EyeFill", "#1E1B4B"),
          shapeEllipse("GlintL", -9, -86, 2.2, 2.2),
          shapeEllipse("GlintR", 15, -86, 2.2, 2.2),
          shapeFill("White", "#FFFFFF"),
        ]),
        // Raised curious eyebrows
        shapeGroup("Brows", [
          shapePath("BrowL", [[-18, -96], [-6, -98]], false),
          shapePath("BrowR", [[7, -101], [20, -98]], false),
          shapeStroke("BrowStroke", "#1E1B4B", 3),
        ]),
        // Excited curious slight smile
        shapeGroup("Mouth", [
          shapePath("SmileArc", [[-7, -68], [0, -64], [9, -67]], false),
          shapeStroke("MouthStroke", "#9F1239", 3),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: -5 },
          { t: 90, v: 8 },
          { t: 180, v: -5 },
        ]),
        p: { a: 0, k: [0, -52, 0] },
        a: { a: 0, k: [0, -52, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),
  ],
};
