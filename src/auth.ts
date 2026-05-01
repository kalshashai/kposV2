import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { PrismaAdapter } from "@auth/prisma-adapter";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export const { auth, handlers, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8
  },
  secret: env.AUTH_SECRET,
  trustHost: env.AUTH_TRUST_HOST === "true",
  pages: {
    signIn: "/login"
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const username = typeof credentials?.username === "string" ? credentials.username.trim() : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";

        if (!username || !password) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            OR: [{ username }, { email: username }]
          },
          include: {
            userRoles: {
              include: {
                role: {
                  include: {
                    rolePermissions: {
                      include: {
                        permission: true
                      }
                    }
                  }
                }
              }
            }
          }
        });

        if (!user?.passwordHash || !user.isActive) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() }
        });

        const roles = user.userRoles.map(({ role }) => role.name);
        const permissions = user.userRoles.flatMap(({ role }) =>
          role.rolePermissions.map(({ permission }) => permission.name)
        );

        return {
          id: user.id,
          name:
            [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || user.username,
          email: user.email,
          username: user.username,
          isAdmin: user.isAdmin,
          roles,
          permissions: [...new Set(permissions)]
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username ?? "";
        token.isAdmin = user.isAdmin ?? false;
        token.roles = user.roles ?? [];
        token.permissions = user.permissions ?? [];
      }

      return token;
    },
    async session({ session, token }) {
      if (!session.user) {
        return session;
      }

      const enrichedUser = await prisma.user.findUnique({
        where: { id: String(token.id) },
        include: {
          userRoles: {
            include: {
              role: {
                include: {
                  rolePermissions: {
                    include: {
                      permission: true
                    }
                  }
                }
              }
            }
          }
        }
      });

      if (!enrichedUser) {
        session.user.id = String(token.id);
        session.user.username = String(token.username ?? "");
        session.user.isAdmin = Boolean(token.isAdmin);
        session.user.roles = Array.isArray(token.roles) ? token.roles.map(String) : [];
        session.user.permissions = Array.isArray(token.permissions)
          ? token.permissions.map(String)
          : [];
        return session;
      }

      session.user.id = enrichedUser.id;
      session.user.username = enrichedUser.username;
      session.user.isAdmin = enrichedUser.isAdmin;
      session.user.roles = enrichedUser.userRoles.map(({ role }) => role.name);
      session.user.permissions = [
        ...new Set(
          enrichedUser.userRoles.flatMap(({ role }) =>
            role.rolePermissions.map(({ permission }) => permission.name)
          )
        )
      ];
      session.user.name =
        [enrichedUser.firstName, enrichedUser.lastName].filter(Boolean).join(" ").trim() ||
        enrichedUser.username;
      session.user.email = enrichedUser.email;

      return session;
    }
  }
});
