import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@riciclapp.it" },
    update: {},
    create: {
      name: "Admin Riciclapp",
      email: "admin@riciclapp.it",
      password: adminPassword,
      ruolo: "ADMIN",
      zona: "centro",
      punti: 1000,
    },
  });

  const userPassword = await bcrypt.hash("user123", 12);
  const user = await prisma.user.upsert({
    where: { email: "mario@example.it" },
    update: {},
    create: {
      name: "Mario Rossi",
      email: "mario@example.it",
      password: userPassword,
      ruolo: "USER",
      zona: "centro",
      punti: 250,
    },
  });

  const altriUtenti = [
    { name: "Laura Bianchi", email: "laura@example.it", zona: "centro", punti: 580 },
    { name: "Giuseppe Verdi", email: "giuseppe@example.it", zona: "periferia", punti: 420 },
    { name: "Anna Neri", email: "anna@example.it", zona: "centro", punti: 710 },
    { name: "Marco Gialli", email: "marco@example.it", zona: "nord", punti: 190 },
    { name: "Sofia Marini", email: "sofia@example.it", zona: "centro", punti: 340 },
    { name: "Luca Moretti", email: "luca@example.it", zona: "periferia", punti: 95 },
    { name: "Elena Conti", email: "elena@example.it", zona: "sud", punti: 620 },
    { name: "Paolo Romano", email: "paolo@example.it", zona: "centro", punti: 275 },
    { name: "Chiara Esposito", email: "chiara@example.it", zona: "ovest", punti: 155 },
  ];
  for (const u of altriUtenti) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: userPassword, ruolo: "USER" },
    });
  }

  await prisma.oggettoRiciclo.deleteMany();
  const oggetti = [
    { nome: "Bottiglia di plastica", categoria: "PLASTICA" as const, istruzioni: "Sciacqua la bottiglia, rimuovi il tappo. Schiaccia e butta nel contenitore della PLASTICA.", curiosita: "Una bottiglia di plastica impiega fino a 450 anni per decomporsi.", searchKeywords: "bottiglia plastica acqua bevanda" },
    { nome: "Barattolo di vetro", categoria: "VETRO" as const, istruzioni: "Sciacqua il barattolo, rimuovi il tappo. Butta nel contenitore del VETRO.", curiosita: "Il vetro è riciclabile al 100% infinite volte senza perdere qualità.", searchKeywords: "barattolo vetro marmellata conserva" },
    { nome: "Scatola di cartone", categoria: "CARTA" as const, istruzioni: "Rimuovi nastro adesivo e parti in plastica. Appiattisci e butta nella CARTA.", curiosita: "Riciclare 1 tonnellata di carta salva 17 alberi e 26.000 litri d'acqua.", searchKeywords: "scatola cartone imballaggio scatolone" },
    { nome: "Fondi di caffè", categoria: "ORGANICO" as const, istruzioni: "Butta i fondi nel contenitore dell'ORGANICO. Ottimi anche per il compostaggio.", curiosita: "I fondi di caffè sono ricchi di azoto, ottimo fertilizzante naturale.", searchKeywords: "caffè fondi caffe organico" },
    { nome: "Mozziconi di sigaretta", categoria: "INDIFERENZIATO" as const, istruzioni: "Vanno nel SECCO RESIDUO (indifferenziato). NON buttarli per terra.", curiosita: "Un mozzicone può contaminare fino a 1000 litri d'acqua.", searchKeywords: "mozziconi sigaretta fumo" },
    { nome: "Lattina di alluminio", categoria: "ALLUMINIO" as const, istruzioni: "Sciacqua la lattina, schiacciala. Butta nel contenitore dell'ALLUMINIO.", curiosita: "Riciclare una lattina risparmia energia per far funzionare una TV per 3 ore.", searchKeywords: "lattina alluminio coca birra bevanda" },
    { nome: "Olio da cucina esausto", categoria: "OLIO" as const, istruzioni: "Raccogli l'olio in una bottiglia. Portalo all'isola ecologica. Mai nel lavandino.", curiosita: "1 litro d'olio inquina fino a 1.000.000 di litri d'acqua.", searchKeywords: "olio cucina esausto frittura" },
    { nome: "Batterie esauste", categoria: "RAEE" as const, istruzioni: "Portale all'isola ecologica o nei contenitori dei supermercati. Mai nell'indifferenziato.", curiosita: "Una batteria al mercurio può contaminare 600.000 litri d'acqua.", searchKeywords: "batterie pile esauste raee elettronica" },
    { nome: "Mobili vecchi", categoria: "INGOMBRANTI" as const, istruzioni: "Contatta il servizio ritiro ingombranti del tuo comune.", curiosita: "Ogni anno 400.000 tonnellate di ingombranti vengono abbandonati illegalmente.", searchKeywords: "mobili ingombranti armadio divano letto" },
    { nome: "Vestiti usati", categoria: "TESSILE" as const, istruzioni: "Deposita nei cassonetti per la raccolta TESSILE. Puliti e in buono stato.", curiosita: "Solo l'1% dei materiali tessili viene riciclato in nuovi capi.", searchKeywords: "vestiti abiti tessile usato doni" },
  ];
  for (const o of oggetti) {
    await prisma.oggettoRiciclo.create({ data: o });
  }

  const badges = [
    { nome: "Primo Passo", descrizione: "Fai la tua prima segnalazione", icona: "🌱", requisito: "SEGNALAZIONI", soglia: 1 },
    { nome: "Segnalatore Frequente", descrizione: "Fai 5 segnalazioni", icona: "🔔", requisito: "SEGNALAZIONI", soglia: 5 },
    { nome: "Segnalatore Esperto", descrizione: "Fai 20 segnalazioni", icona: "⭐", requisito: "SEGNALAZIONI", soglia: 20 },
    { nome: "Ricercatore", descrizione: "Fai 10 ricerche nella guida riciclo", icona: "🔍", requisito: "RICERCHE", soglia: 10 },
    { nome: "Eco-Studioso", descrizione: "Fai 50 ricerche nella guida riciclo", icona: "📚", requisito: "RICERCHE", soglia: 50 },
    { nome: "100 Punti", descrizione: "Raggiungi 100 punti totali", icona: "💯", requisito: "PUNTI_TOTALI", soglia: 100 },
    { nome: "Cittadino Green", descrizione: "Raggiungi 500 punti totali", icona: "🌿", requisito: "PUNTI_TOTALI", soglia: 500 },
  ];
  for (const b of badges) {
    await prisma.badge.upsert({ where: { nome: b.nome }, update: {}, create: b });
  }

  const oggi = new Date();
  await prisma.sfida.deleteMany();
  const sfide = [
    { titolo: "Segnala 3 rifiuti abbandonati", descrizione: "Segnala 3 situazioni di rifiuti abbandonati", puntiRicompensa: 30, obiettivo: 3, tipo: "SEGNALAZIONI", inizio: oggi, fine: new Date(oggi.getTime() + 7 * 86400000) },
    { titolo: "Esplora il riciclo", descrizione: "Fai 5 ricerche su come smaltire oggetti", puntiRicompensa: 20, obiettivo: 5, tipo: "RICERCHE", inizio: oggi, fine: new Date(oggi.getTime() + 7 * 86400000) },
    { titolo: "Centurione dei punti", descrizione: "Guadagna 100 punti in una settimana", puntiRicompensa: 50, obiettivo: 100, tipo: "PUNTI_TOTALI", inizio: oggi, fine: new Date(oggi.getTime() + 7 * 86400000) },
  ];
  for (const s of sfide) {
    await prisma.sfida.create({ data: s });
  }

  await prisma.calendarioRaccolta.deleteMany();
  type CE = { zona: string; giornoSettimana: number; tipologia: "ORGANICO" | "PLASTICA" | "CARTA" | "VETRO" | "INDIFERENZIATO" | "ALLUMINIO"; orario: string };
  const calendarEntries: CE[] = [
    { zona: "centro", giornoSettimana: 1, tipologia: "ORGANICO", orario: "6:00-8:00" },
    { zona: "centro", giornoSettimana: 1, tipologia: "PLASTICA", orario: "8:00-10:00" },
    { zona: "centro", giornoSettimana: 2, tipologia: "CARTA", orario: "6:00-8:00" },
    { zona: "centro", giornoSettimana: 2, tipologia: "VETRO", orario: "8:00-10:00" },
    { zona: "centro", giornoSettimana: 3, tipologia: "ORGANICO", orario: "6:00-8:00" },
    { zona: "centro", giornoSettimana: 3, tipologia: "INDIFERENZIATO", orario: "8:00-10:00" },
    { zona: "centro", giornoSettimana: 4, tipologia: "PLASTICA", orario: "6:00-8:00" },
    { zona: "centro", giornoSettimana: 4, tipologia: "ALLUMINIO", orario: "8:00-10:00" },
    { zona: "centro", giornoSettimana: 5, tipologia: "ORGANICO", orario: "6:00-8:00" },
    { zona: "centro", giornoSettimana: 5, tipologia: "CARTA", orario: "8:00-10:00" },
    { zona: "centro", giornoSettimana: 6, tipologia: "VETRO", orario: "8:00-12:00" },
    { zona: "periferia", giornoSettimana: 1, tipologia: "ORGANICO", orario: "6:00-8:00" },
    { zona: "periferia", giornoSettimana: 2, tipologia: "PLASTICA", orario: "6:00-8:00" },
    { zona: "periferia", giornoSettimana: 3, tipologia: "CARTA", orario: "6:00-8:00" },
    { zona: "periferia", giornoSettimana: 4, tipologia: "VETRO", orario: "6:00-8:00" },
    { zona: "periferia", giornoSettimana: 5, tipologia: "INDIFERENZIATO", orario: "6:00-8:00" },
    { zona: "nord", giornoSettimana: 1, tipologia: "PLASTICA", orario: "7:00-9:00" },
    { zona: "nord", giornoSettimana: 2, tipologia: "ORGANICO", orario: "7:00-9:00" },
    { zona: "nord", giornoSettimana: 3, tipologia: "VETRO", orario: "7:00-9:00" },
    { zona: "nord", giornoSettimana: 4, tipologia: "CARTA", orario: "7:00-9:00" },
    { zona: "nord", giornoSettimana: 5, tipologia: "ALLUMINIO", orario: "7:00-9:00" },
    { zona: "nord", giornoSettimana: 6, tipologia: "ORGANICO", orario: "8:00-10:00" },
    { zona: "sud", giornoSettimana: 1, tipologia: "CARTA", orario: "8:00-10:00" },
    { zona: "sud", giornoSettimana: 2, tipologia: "VETRO", orario: "8:00-10:00" },
    { zona: "sud", giornoSettimana: 3, tipologia: "PLASTICA", orario: "8:00-10:00" },
    { zona: "sud", giornoSettimana: 4, tipologia: "ORGANICO", orario: "8:00-10:00" },
    { zona: "sud", giornoSettimana: 5, tipologia: "INDIFERENZIATO", orario: "8:00-10:00" },
    { zona: "sud", giornoSettimana: 6, tipologia: "PLASTICA", orario: "9:00-11:00" },
    { zona: "ovest", giornoSettimana: 1, tipologia: "ORGANICO", orario: "7:00-9:00" },
    { zona: "ovest", giornoSettimana: 2, tipologia: "INDIFERENZIATO", orario: "7:00-9:00" },
    { zona: "ovest", giornoSettimana: 3, tipologia: "PLASTICA", orario: "7:00-9:00" },
    { zona: "ovest", giornoSettimana: 4, tipologia: "ORGANICO", orario: "7:00-9:00" },
    { zona: "ovest", giornoSettimana: 5, tipologia: "ALLUMINIO", orario: "7:00-9:00" },
    { zona: "ovest", giornoSettimana: 6, tipologia: "VETRO", orario: "9:00-12:00" },
  ];
  for (const entry of calendarEntries) {
    await prisma.calendarioRaccolta.create({ data: entry });
  }

  await prisma.segnalazione.deleteMany();
  const utentiMap = new Map<string, string>();
  const tuttiUtenti = await prisma.user.findMany({ select: { id: true, email: true, zona: true } });
  for (const u of tuttiUtenti) utentiMap.set(u.email, u.id);

  const uid = (email: string) => utentiMap.get(email)!;

  type Seg = { userId: string; tipo: "RIFIUTI_ABBADONATI" | "CASSONETTO_PIENO" | "CASSONETTO_ROTTO" | "DISCARICA_ABUSIVA" | "ODORE_INSALUBRE" | "STRADA_SPORCA" | "ALTRO"; descrizione: string; latitudine: number; longitudine: number; indirizzo: string; stato: "APERTA" | "IN_LAVORAZIONE" | "CHIUSA" };
  const segnalazioni: Seg[] = [
    { userId: uid("mario@example.it"), tipo: "RIFIUTI_ABBADONATI", descrizione: "Sacchi di rifiuti abbandonati vicino al parco pubblico", latitudine: 45.4642, longitudine: 9.19, indirizzo: "Via Roma, Centro", stato: "APERTA" },
    { userId: uid("mario@example.it"), tipo: "CASSONETTO_PIENO", descrizione: "Cassonetto della plastica traboccante da 3 giorni", latitudine: 45.4662, longitudine: 9.185, indirizzo: "Piazza Duomo", stato: "IN_LAVORAZIONE" },
    { userId: uid("laura@example.it"), tipo: "STRADA_SPORCA", descrizione: "Strada non spazzata da settimane, rifiuti ovunque", latitudine: 45.463, longitudine: 9.195, indirizzo: "Via Manzoni, Centro", stato: "APERTA" },
    { userId: uid("laura@example.it"), tipo: "CASSONETTO_ROTTO", descrizione: "Cassonetto dell'organico con sportello rotto", latitudine: 45.461, longitudine: 9.188, indirizzo: "Corso Italia, 12", stato: "CHIUSA" },
    { userId: uid("giuseppe@example.it"), tipo: "DISCARICA_ABUSIVA", descrizione: "Materiale edile abbandonato in periferia", latitudine: 45.455, longitudine: 9.175, indirizzo: "Via Garibaldi, Periferia", stato: "APERTA" },
    { userId: uid("giuseppe@example.it"), tipo: "ODORE_INSALUBRE", descrizione: "Cattivo odore persistente vicino ai cassonetti", latitudine: 45.456, longitudine: 9.178, indirizzo: "Piazza della Repubblica", stato: "IN_LAVORAZIONE" },
    { userId: uid("anna@example.it"), tipo: "RIFIUTI_ABBADONATI", descrizione: "Materasso e mobili abbandonati accanto ai cassonetti", latitudine: 45.468, longitudine: 9.192, indirizzo: "Viale Monza, 5", stato: "APERTA" },
    { userId: uid("anna@example.it"), tipo: "ALTRO", descrizione: "Lavatrice abbandonata sul marciapiede", latitudine: 45.469, longitudine: 9.194, indirizzo: "Via Padova, 23", stato: "CHIUSA" },
    { userId: uid("marco@example.it"), tipo: "CASSONETTO_PIENO", descrizione: "Cassonetti del vetro pieni da oltre una settimana", latitudine: 45.471, longitudine: 9.182, indirizzo: "Via xx Settembre", stato: "APERTA" },
    { userId: uid("sofia@example.it"), tipo: "STRADA_SPORCA", descrizione: "Zona mercato, strada sporca e rifiuti per terra", latitudine: 45.465, longitudine: 9.186, indirizzo: "Piazza del Mercato", stato: "IN_LAVORAZIONE" },
    { userId: uid("luca@example.it"), tipo: "RIFIUTI_ABBADONATI", descrizione: "Sacchetti abbandonati lungo la pista ciclabile", latitudine: 45.458, longitudine: 9.18, indirizzo: "Pista ciclabile viale Cremona", stato: "APERTA" },
  ];
  for (const s of segnalazioni) {
    await prisma.segnalazione.create({ data: s });
  }

  const oggettiList = await prisma.oggettoRiciclo.findMany();
  const scanQueries = [
    { q: "bottiglia plastica", cat: "PLASTICA" },
    { q: "barattolo vetro", cat: "VETRO" },
    { q: "lattina alluminio", cat: "ALLUMINIO" },
    { q: "giornale", cat: "CARTA" },
    { q: "fondi caffè", cat: "ORGANICO" },
    { q: "batterie esauste", cat: "RAEE" },
    { q: "olio cucina", cat: "OLIO" },
    { q: "vestiti usati", cat: "TESSILE" },
    { q: "scatola cartone", cat: "CARTA" },
    { q: "mozziconi sigaretta", cat: "INDIFERENZIATO" },
  ];

  for (const u of tuttiUtenti) {
    const numScan = 2 + Math.floor(Math.random() * 4);
    const shuffled = [...scanQueries].sort(() => Math.random() - 0.5).slice(0, numScan);
    for (const sq of shuffled) {
      const match = oggettiList.find((o) => o.categoria === sq.cat);
      await prisma.storicoRicerca.create({
        data: {
          userId: u.id,
          query: sq.q,
          oggettoId: match?.id || null,
          categoria: sq.cat,
          tipo: Math.random() > 0.5 ? "SCAN" : "RICERCA",
          punti: Math.random() > 0.5 ? 5 : 0,
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 7 * 86400000)),
        },
      });
    }
  }

  console.log("Seed completato!");
  console.log("Admin: admin@riciclapp.it / admin123");
  console.log("Utente: mario@example.it / user123");
  console.log(`${oggetti.length} oggetti, ${badges.length} badge, ${sfide.length} sfide, ${calendarEntries.length} calendari, ${segnalazioni.length} segnalazioni`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });