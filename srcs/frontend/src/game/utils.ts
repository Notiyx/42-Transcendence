import * as BABYLON from "@babylonjs/core";
import type { GameSettings } from "./GameSettings";
import type { GraphicsSettings } from "./GraphicsSettings";

export function isInCollision(
  collisionEvent:
    | BABYLON.IPhysicsCollisionEvent
    | BABYLON.IBasePhysicsCollisionEvent,
  body: BABYLON.PhysicsBody,
): boolean {
  return (
    collisionEvent.collider === body || collisionEvent.collidedAgainst === body
  );
}

function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

export function checkGameSettings(): boolean {
  let ball = settings.ball;
  let paddle = settings.paddle;
  let terrain = settings.terrain;
  let graphics = settings.graphics;
  let rules = settings.rules;
  if (
    !isInRange(ball.startSpeed, 10, 100) ||
    !isInRange(ball.maxSpeed, 0, Infinity) ||
    !isInRange(ball.speedIncrement, 0, 10) ||
    !isInRange(ball.maxReboundAngle, 0, 60) ||
    !isInRange(ball.startMaxAngle, 0, 60) ||
    !isInRange(ball.size, 1, 8) ||
    !isInRange(paddle.size, 2, terrain.width / 2) ||
    !isInRange(paddle.maxSpeed, 10, 100) ||
    !isInRange(paddle.acceleration, 1, 100) ||
    !isInRange(paddle.damping, 1, 100) ||
    !isInRange(paddle.ballAcceleration, 0, 1) ||
    !isInRange(paddle.restitution, 0, 1) ||
    !isInRange(terrain.length, 40, 200) ||
    !isInRange(terrain.width, 40, 200) ||
    !isInRange(rules.scoreToWin, 1, 99) ||
    !isInRange(rules.startDelay, 0, 1) ||
    !isInRange(graphics.glow, 0, 1) ||
    !isInRange(graphics.highlight, 0, 5) ||
    !isInRange(graphics.scoreSize, 1, 1000)
  )
    return false;
  return true;
}

export function getColor(color: string): BABYLON.Color3 {
  switch (color) {
    case "green":
      return BABYLON.Color3.Green();
    case "blue":
      return BABYLON.Color3.Blue();
    case "teal":
      return BABYLON.Color3.Teal();
    case "red":
      return BABYLON.Color3.Red();
    case "yellow":
      return BABYLON.Color3.Yellow();
    case "white":
      return BABYLON.Color3.White();
    case "black":
      return BABYLON.Color3.Black();
    case "magenta":
      return BABYLON.Color3.Magenta();
    case "purple":
      return BABYLON.Color3.Purple();
    case "gray":
      return BABYLON.Color3.Gray();
    case "orange":
      return new BABYLON.Color3(1, 0.5, 0);
    case "random":
      return BABYLON.Color3.Random();

    default:
      return BABYLON.Color3.White();
  }
}

export function createNeonMaterial(
  scene: BABYLON.Scene,
  color: BABYLON.Color3,
  name: string,
): BABYLON.StandardMaterial {
  let neonMat: BABYLON.StandardMaterial = new BABYLON.StandardMaterial(
    name,
    scene,
  );
  neonMat.emissiveColor = color;
  return neonMat;
}
