import { prisma } from "@/lib/prisma";

export async function creaNotifica(
  userId: string,
  tipo: string,
  titolo: string,
  messaggio: string,
  link?: string,
) {
  return prisma.notifica.create({
    data: { userId, tipo, titolo, messaggio, link },
  });
}

export async function controllaBadge(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      punti: true,
      ricerche: true,
      _count: { select: { segnalazioni: true } },
      badge: { include: { badge: true } },
    },
  });
  if (!user) return;

  const badgeTotali = await prisma.badge.findMany();
  const badgeOttenuti = new Set(user.badge.map((b) => b.badge.id));
  const countSegnalazioni = user._count.segnalazioni;

  for (const badge of badgeTotali) {
    if (badgeOttenuti.has(badge.id)) continue;

    let soddisfatto = false;
    if (badge.requisito === "SEGNALAZIONI") {
      soddisfatto = countSegnalazioni >= badge.soglia;
    } else if (badge.requisito === "PUNTI_TOTALI") {
      soddisfatto = user.punti >= badge.soglia;
    } else if (badge.requisito === "RICERCHE") {
      soddisfatto = user.ricerche >= badge.soglia;
    }

    if (soddisfatto) {
      await prisma.userBadge.create({
        data: { userId, badgeId: badge.id },
      });
      await creaNotifica(
        userId,
        "BADGE",
        "Nuovo badge sbloccato!",
        `Hai ottenuto il badge "${badge.nome}": ${badge.descrizione}`,
        "/dashboard/gamification",
      );
    }
  }

  const sfideAttive = await prisma.sfida.findMany({
    where: { attivo: true },
    include: {
      user: { where: { userId } },
    },
  });

  for (const sfida of sfideAttive) {
    const partecipazione = sfida.user[0];
    if (!partecipazione || partecipazione.completata) continue;

    let progressoAttuale = 0;
    if (sfida.tipo === "SEGNALAZIONI") {
      progressoAttuale = countSegnalazioni;
    } else if (sfida.tipo === "PUNTI_TOTALI") {
      progressoAttuale = user.punti;
    } else if (sfida.tipo === "RICERCHE") {
      progressoAttuale = user.ricerche;
    }

    if (progressoAttuale >= sfida.obiettivo) {
      await prisma.userSfida.update({
        where: { userId_sfidaId: { userId, sfidaId: sfida.id } },
        data: { completata: true, progresso: sfida.obiettivo },
      });

      await prisma.user.update({
        where: { id: userId },
        data: { punti: { increment: sfida.puntiRicompensa } },
      });

      await creaNotifica(
        userId,
        "SFIDA",
        "Sfida completata!",
        `Hai completato "${sfida.titolo}" e guadagnato ${sfida.puntiRicompensa} punti!`,
        "/dashboard/gamification",
      );
    } else if (progressoAttuale > partecipazione.progresso) {
      await prisma.userSfida.update({
        where: { userId_sfidaId: { userId, sfidaId: sfida.id } },
        data: { progresso: progressoAttuale },
      });
    }
  }
}