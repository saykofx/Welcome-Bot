import { Events, type Client } from "discord.js";
import { handleJoin } from "./welcome";
import { handleLeave } from "./goodbye";

export function bindEvents(client: Client) {
  client.on(Events.GuildMemberAdd, (member) => {
    handleJoin(member).catch((e) => console.error("welcome:", e));
  });

  client.on(Events.GuildMemberRemove, (member) => {
    handleLeave(member).catch((e) => console.error("bye:", e));
  });
}
