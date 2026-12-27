import {
  RollButton,
  RollButtonProps,
} from "@/app/arena/[gameId]/Shop/ActionsBar/RollButton";
import {
  EndTurnButton,
  EndTurnButtonProps,
} from "@/app/arena/[gameId]/Shop/ActionsBar/EndTurnButton";
import {
  ViewPackButton,
  ViewPackButtonProps,
} from "@/app/arena/[gameId]/Shop/ActionsBar/ViewPackButton";
import React from "react";

type ActionProps = RollButtonProps & EndTurnButtonProps & ViewPackButtonProps;

export function ActionsBar(props: ActionProps) {
  return (
    <div className="flex justify-between">
      <RollButton {...props} />
      <ViewPackButton {...props} />
      <EndTurnButton {...props} />
    </div>
  );
}
