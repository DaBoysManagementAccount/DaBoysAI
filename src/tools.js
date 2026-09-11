import { createGetUserInfoTool } from "./tools/getUserInfo";
import { createGetServerInfoTool } from "./tools/getServerInfo";
import { createGetUserInfoRelatedToServerTool } from "./tools/getUserInfoRelatedToServer";

export function createTools(env) {
    return {
        getServerInfo: createGetServerInfoTool(env),
        getUserInfo: createGetUserInfoTool(env),
        somethingElse: createGetUserInfoRelatedToServerTool(env),
    };
}