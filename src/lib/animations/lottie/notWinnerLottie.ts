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

export const notWinnerCharacterLottie = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: OP,
  w: 320,
  h: 320,
  nm: "NotWinnerHopefulCharacter",
  ddd: 0,
  assets: [],
  layers: [
    // 1. Shooting Star arcing across upper right sky
    shapeLayer(
      1,
      "ShootingStar",
      [
        shapeGroup("Trail", [
          shapePath("Tail", [[0, 0], [-42, 16]], false),
          shapeStroke("TailStroke", "#C4B5FD", 3.5, 85),
        ]),
        shapeGroup("StarHead", [
          shapeEllipse("Core", 0, 0, 10, 10),
          shapeFill("CoreFill", "#FDE68A"),
        ]),
      ],
      {
        o: anim1D([
          { t: 0, v: 0 },
          { t: 25, v: 100 },
          { t: 115, v: 95 },
          { t: 145, v: 0 },
          { t: 180, v: 0 },
        ]),
        r: { a: 0, k: 0 },
        p: anim2D([
          { t: 0, x: 80, y: 78 },
          { t: 145, x: 278, y: 26 },
          { t: 180, x: 278, y: 26 },
        ]),
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 2. Twinkling Background Stars
    shapeLayer(
      2,
      "Star1",
      [
        shapeGroup("Star", [
          shapeEllipse("Dot", 0, 0, 6, 6),
          shapeFill("Fill", "#E0E7FF"),
        ]),
      ],
      {
        o: anim1D([
          { t: 0, v: 30 },
          { t: 90, v: 90 },
          { t: 180, v: 30 },
        ]),
        r: { a: 0, k: 0 },
        p: { a: 0, k: [58, 62, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),
    shapeLayer(
      3,
      "Star2",
      [
        shapeGroup("Star", [
          shapeEllipse("Dot", 0, 0, 7, 7),
          shapeFill("Fill", "#FDE68A"),
        ]),
      ],
      {
        o: anim1D([
          { t: 0, v: 85 },
          { t: 90, v: 25 },
          { t: 180, v: 85 },
        ]),
        r: { a: 0, k: 0 },
        p: { a: 0, k: [256, 78, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 3. Ground Shadow
    shapeLayer(
      4,
      "GroundShadow",
      [
        shapeGroup("Shadow", [
          shapeEllipse("ShadowEllipse", 0, 0, 104, 16),
          shapeFill("Fill", "#020617", 40),
        ]),
      ],
      {
        o: { a: 0, k: 50 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [160, 284, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 4. Body Root (Calm gentle breathing)
    nullLayer(
      10,
      "BodyRoot",
      {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: anim2D([
          { t: 0, x: 160, y: 206 },
          { t: 90, x: 160, y: 202 },
          { t: 180, x: 160, y: 206 },
        ]),
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP
    ),

    // 5. Legs & Shoes
    shapeLayer(
      11,
      "Legs",
      [
        shapeGroup("LeftLeg", [
          shapePath("LegPath", [[-15, 22], [-16, 64]], false),
          shapeStroke("Stroke", "#1E293B", 16),
        ]),
        shapeGroup("RightLeg", [
          shapePath("LegPath", [[15, 22], [16, 64]], false),
          shapeStroke("Stroke", "#1E293B", 16),
        ]),
        shapeGroup("LeftShoe", [
          shapeRect("Shoe", -18, 70, 25, 11, 5),
          shapeFill("Fill", "#818CF8"),
        ]),
        shapeGroup("RightShoe", [
          shapeRect("Shoe", 18, 70, 25, 11, 5),
          shapeFill("Fill", "#818CF8"),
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

    // 6. Left Arm holding Ticket gently
    shapeLayer(
      12,
      "LeftArm",
      [
        shapeGroup("Arm", [
          shapePath("ArmPath", [[0, 0], [-20, 22], [-12, 38]], false),
          shapeStroke("Sleeve", "#312E81", 15),
        ]),
        shapeGroup("Ticket", [
          shapeRect("Card", -14, 46, 30, 18, 3),
          shapeFill("CardFill", "#C7D2FE"),
        ]),
        shapeGroup("Hand", [
          shapeEllipse("Palm", -10, 40, 14, 14),
          shapeFill("Skin", "#F4C7A1"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: 0 },
          { t: 90, v: 4 },
          { t: 180, v: 0 },
        ]),
        p: { a: 0, k: [-30, -32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 7. Right Arm pointing softly / open toward hope
    shapeLayer(
      13,
      "RightArm",
      [
        shapeGroup("Arm", [
          shapePath("ArmPath", [[0, 0], [24, 16], [40, 4]], false),
          shapeStroke("Sleeve", "#312E81", 15),
        ]),
        shapeGroup("Hand", [
          shapeEllipse("Palm", 42, 2, 14, 14),
          shapeFill("Skin", "#F4C7A1"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: 0 },
          { t: 90, v: -8 },
          { t: 180, v: 0 },
        ]),
        p: { a: 0, k: [30, -32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 8. Torso / Midnight Jacket + Soft Lavender Scarf
    shapeLayer(
      14,
      "Torso",
      [
        shapeGroup("Jacket", [
          shapeRect("TorsoRect", 0, -10, 68, 72, 20),
          shapeFill("JacketFill", "#3730A3"),
        ]),
        shapeGroup("Scarf", [
          shapeRect("ScarfBand", 0, -40, 46, 16, 8),
          shapeFill("ScarfFill", "#A78BFA"),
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

    // 9. Hopeful Head looking up toward shooting star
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
        shapeGroup("Cheeks", [
          shapeEllipse("CheekL", -15, -75, 9, 5),
          shapeEllipse("CheekR", 19, -75, 9, 5),
          shapeFill("Blush", "#F472B6", 35),
        ]),
        // Warm hopeful eyes gazing upward right
        shapeGroup("Eyes", [
          shapeEllipse("EyeL", -7, -87, 6.2, 7.5),
          shapeEllipse("EyeR", 17, -87, 6.2, 7.5),
          shapeFill("EyeFill", "#1E1B4B"),
          shapeEllipse("GlintL", -5.5, -89, 2.2, 2.2),
          shapeEllipse("GlintR", 18.5, -89, 2.2, 2.2),
          shapeFill("White", "#FFFFFF"),
        ]),
        shapeGroup("Brows", [
          shapePath("BrowL", [[-14, -97], [-2, -99]], false),
          shapePath("BrowR", [[11, -99], [23, -96]], false),
          shapeStroke("BrowStroke", "#1E1B4B", 2.8),
        ]),
        // Gentle, encouraging warm smile
        shapeGroup("Smile", [
          shapePath("SmileArc", [[-9, -69], [2, -64], [13, -69]], false),
          shapeStroke("MouthStroke", "#9F1239", 3),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: -6 },
          { t: 90, v: -11 },
          { t: 180, v: -6 },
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
