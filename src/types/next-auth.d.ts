import { Permission } from "@prisma/client";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      permissions: Permission[];
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    permissions: Permission[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username: string;
    permissions: Permission[];
  }
}
