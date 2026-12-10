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
  staticTransform,
} from "./lottieBuilder";

const OP = 180;

function createConfettiStarLayer(
  ind: number,
  nm: string,
  color: string,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  delay = 0
) {
  return shapeLayer(
    ind,
    nm,
    [
      shapeGroup("ConfettiPiece", [
        shapeRect("Rect", 0, 0, 10, 10, 2),
        shapeFill("Fill", color),
      ]),
    ],
    {
      o: anim1D([
        { t: delay, v: 0 },
        { t: delay + 15, v: 100 },
        { t: delay + 110, v: 90 },
        { t: OP, v: 0 },
      ]),
      r: anim1D([
        { t: delay, v: 0 },
        { t: OP, v: 360 },
      ]),
      p: anim2D([
        { t: delay, x: startX, y: startY },
        { t: Math.min(OP, delay + 70), x: (startX + endX) / 2, y: endY - 26 },
        { t: OP, x: endX, y: endY + 28 },
      ]),
      a: { a: 0, k: [0, 0, 0] },
      s: { a: 0, k: [100, 100, 100] },
    },
    OP
  );
}

export const winnerCharacterLottie = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: OP,
  w: 320,
  h: 320,
  nm: "WinnerCelebrationCharacter",
  ddd: 0,
  assets: [],
  layers: [
    // 1. Confetti & Sparkles
    createConfettiStarLayer(1, "ConfettiGold1", "#FBBF24", 112, 130, 56, 76, 0),
    createConfettiStarLayer(2, "ConfettiEmerald", "#34D399", 108, 145, 74, 54, 15),
    createConfettiStarLayer(3, "ConfettiViolet", "#A78BFA", 215, 118, 270, 68, 10),
    createConfettiStarLayer(4, "ConfettiGold2", "#FDE047", 220, 140, 258, 108, 28),
    createConfettiStarLayer(5, "ConfettiRose", "#FB7185", 160, 88, 132, 34, 20),

    // 2. Ground Shadow (shrinks when jumping)
    shapeLayer(
      6,
      "GroundShadow",
      [
        shapeGroup("Shadow", [
          shapeEllipse("ShadowEllipse", 0, 0, 112, 18),
          shapeFill("Fill", "#020617", 45),
        ]),
      ],
      {
        o: { a: 0, k: 60 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [160, 284, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: anim2D(
          [
            { t: 0, x: 100, y: 100 },
            { t: 45, x: 76, y: 80 },
            { t: 90, x: 100, y: 100 },
            { t: 135, x: 82, y: 86 },
            { t: 180, x: 100, y: 100 },
          ],
          true
        ),
      },
      OP
    ),

    // 3. Body Root Null (Jumping Bounce)
    nullLayer(
      10,
      "BodyRoot",
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: 0 },
          { t: 45, v: -3 },
          { t: 90, v: 0 },
          { t: 135, v: 3 },
          { t: 180, v: 0 },
        ]),
        p: anim2D([
          { t: 0, x: 160, y: 205 },
          { t: 45, x: 160, y: 184 },
          { t: 90, x: 160, y: 205 },
          { t: 135, x: 160, y: 189 },
          { t: 180, x: 160, y: 205 },
        ]),
        a: { a: 0, k: [0, 0, 0] },
        s: anim2D(
          [
            { t: 0, x: 102, y: 97 },
            { t: 20, x: 97, y: 104 },
            { t: 45, x: 100, y: 100 },
            { t: 90, x: 103, y: 96 },
            { t: 135, x: 99, y: 102 },
            { t: 180, x: 102, y: 97 },
          ],
          true
        ),
      },
      OP
    ),

    // 4. Legs & Shoes
    shapeLayer(
      11,
      "Legs",
      [
        shapeGroup("LeftLeg", [
          shapePath("LegPath", [[-16, 20], [-22, 62]], false),
          shapeStroke("Stroke", "#1E293B", 16),
        ]),
        shapeGroup("RightLeg", [
          shapePath("LegPath", [[16, 20], [22, 62]], false),
          shapeStroke("Stroke", "#1E293B", 16),
        ]),
        shapeGroup("LeftShoe", [
          shapeRect("Shoe", -24, 68, 26, 12, 6),
          shapeFill("Fill", "#F59E0B"),
        ]),
        shapeGroup("RightShoe", [
          shapeRect("Shoe", 24, 68, 26, 12, 6),
          shapeFill("Fill", "#F59E0B"),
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

    // 5. Left Arm (Tossing celebration confetti)
    shapeLayer(
      12,
      "LeftArm",
      [
        shapeGroup("Arm", [
          shapePath("Upper", [[0, 0], [-26, -24], [-38, -52]], false),
          shapeStroke("Sleeve", "#10B981", 15),
        ]),
        shapeGroup("Hand", [
          shapeEllipse("Palm", -40, -56, 15, 15),
          shapeFill("Skin", "#F4C7A1"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: 6 },
          { t: 45, v: -20 },
          { t: 90, v: 4 },
          { t: 135, v: -16 },
          { t: 180, v: 6 },
        ]),
        p: { a: 0, k: [-30, -34, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 6. Right Arm + Golden Trophy
    shapeLayer(
      13,
      "RightArmTrophy",
      [
        shapeGroup("Arm", [
          shapePath("ArmPath", [[0, 0], [28, -18], [40, -48]], false),
          shapeStroke("Sleeve", "#10B981", 15),
        ]),
        shapeGroup("Hand", [
          shapeEllipse("Palm", 42, -52, 15, 15),
          shapeFill("Skin", "#F4C7A1"),
        ]),
        shapeGroup(
          "Trophy",
          [
            // Base
            shapeRect("Base", 42, -62, 22, 6, 2),
            shapeFill("BaseFill", "#B45309"),
            // Stem
            shapeRect("Stem", 42, -70, 7, 12, 2),
            shapeFill("StemFill", "#F59E0B"),
            // Cup
            shapePath(
              "Cup",
              [[24, -104], [60, -104], [54, -76], [30, -76]],
              true
            ),
            shapeFill("CupFill", "#FBBF24"),
            // Left handle
            shapePath("HandleL", [[26, -98], [18, -94], [24, -84]], false),
            shapeStroke("HandleLStroke", "#FDE047", 3.5),
            // Right handle
            shapePath("HandleR", [[58, -98], [66, -94], [60, -84]], false),
            shapeStroke("HandleRStroke", "#FDE047", 3.5),
            // Shine highlight
            shapeRect("Highlight", 34, -90, 5, 18, 2),
            shapeFill("HighlightFill", "#FEF08A", 85),
          ],
          staticTransform()
        ),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: -4 },
          { t: 45, v: 14 },
          { t: 90, v: -4 },
          { t: 135, v: 10 },
          { t: 180, v: -4 },
        ]),
        p: { a: 0, k: [30, -34, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      OP,
      10
    ),

    // 7. Torso / Modern Celebration Jacket
    shapeLayer(
      14,
      "Torso",
      [
        shapeGroup("Jacket", [
          shapeRect("TorsoRect", 0, -10, 68, 72, 20),
          shapeFill("JacketFill", "#059669"),
        ]),
        shapeGroup("ShirtV", [
          shapePath("NeckV", [[-14, -44], [14, -44], [0, -12]], true),
          shapeFill("ShirtFill", "#FEF3C7"),
        ]),
        shapeGroup("GoldBadge", [
          shapeEllipse("Badge", 16, -20, 11, 11),
          shapeFill("BadgeFill", "#FBBF24"),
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

    // 8. Head + Expressive Happy Face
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
            [[-32, -96], [-24, -120], [4, -124], [30, -112], [28, -92], [10, -106], [-16, -102]],
            true
          ),
          shapeFill("HairColor", "#1E1B4B"),
        ]),
        shapeGroup("Cheeks", [
          shapeEllipse("CheekL", -17, -75, 10, 6),
          shapeEllipse("CheekR", 17, -75, 10, 6),
          shapeFill("Blush", "#FB7185", 45),
        ]),
        // Happy smiling eyes
        shapeGroup("HappyEyes", [
          shapePath("EyeL", [[-17, -86], [-11, -91], [-5, -86]], false),
          shapePath("EyeR", [[5, -86], [11, -91], [17, -86]], false),
          shapeStroke("EyeStroke", "#1E1B4B", 3.4),
        ]),
        // Eyebrows
        shapeGroup("Brows", [
          shapePath("BrowL", [[-19, -97], [-6, -100]], false),
          shapePath("BrowR", [[6, -100], [19, -97]], false),
          shapeStroke("BrowStroke", "#1E1B4B", 3),
        ]),
        // Big Joyful Open Smile
        shapeGroup("Smile", [
          shapePath("Mouth", [[-13, -70], [13, -70], [8, -59], [-8, -59]], true),
          shapeFill("MouthFill", "#9F1239"),
        ]),
        shapeGroup("Teeth", [
          shapeRect("TeethBar", 0, -68.5, 18, 4, 2),
          shapeFill("White", "#FFFFFF"),
        ]),
      ],
      {
        o: { a: 0, k: 100 },
        r: anim1D([
          { t: 0, v: -3 },
          { t: 45, v: 5 },
          { t: 90, v: -3 },
          { t: 135, v: 4 },
          { t: 180, v: -3 },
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
