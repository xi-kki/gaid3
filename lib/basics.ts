// Plain-language answers to the questions beginners ask most. Used when the AI is unreachable,
// so the guide still answers the actual question instead of a canned "I hear you".
export interface Basic { id: string; match: RegExp; answer: string }

export const BASICS: Basic[] = [
  { id: 'seed', match: /seed ?phrase|recovery (phrase|words)|secret words|private key/i,
    answer: 'A seed phrase is 12 or 24 words that work like the master key to your wallet. Anyone who has them can take everything in it. Never share them with anyone, not even support, and never type them into a website. Write them on paper and keep it somewhere safe.' },
  { id: 'wallet', match: /wallet/i,
    answer: 'A wallet is an app that holds your digital money and lets you send and receive it. To get one, install the Sui Wallet only from sui.io, set a password, and write your 12 recovery words on paper. Start with a tiny amount until you feel comfortable.' },
  { id: 'gas', match: /\bgas\b|network fee|transaction fee|fees?\b/i,
    answer: 'Gas is the small fee you pay each time you do something on the network, like sending money. On Sui it is usually a fraction of a cent. Always keep a little SUI in your wallet to cover it.' },
  { id: 'sui', match: /\bsui\b/i,
    answer: 'Sui is a network where people send money and use apps, a bit like a shared bank that nobody owns. Its coin is called SUI. It is fast and the fees are very small, which is why many beginners start there.' },
  { id: 'walrus', match: /walrus/i,
    answer: 'Walrus is a place to store files online that no single company controls. Gaid3 uses it to keep your learning progress, so it stays yours.' },
  { id: 'scam', match: /scam|phish|airdrop|giveaway|dm me|fake|hack|safe\b|trust/i,
    answer: 'Be careful with anything that promises free money, rushes you, or asks you to connect your wallet from a link. Real support never messages you first and never asks for your recovery words. If in doubt, close the page and go to the official site yourself.' },
  { id: 'stablecoin', match: /stable ?coin|usdc|usdt/i,
    answer: 'A stablecoin is digital money built to stay worth one US dollar. USDC is a common one. People use them to send money across borders without the price jumping around.' },
  { id: 'swap', match: /\bswap|exchange|trade|buy crypto|buy sui/i,
    answer: 'A swap trades one coin for another inside your wallet. Use a well known app, check the coin address matches the official one, and try a very small amount first. Prices can move while you wait, so do not rush.' },
  { id: 'nft', match: /\bnfts?\b/i,
    answer: 'An NFT is a digital item, like art or a ticket, that you can prove you own. Many are worthless, so never buy one just because someone online pushed you to.' },
  { id: 'blockchain', match: /blockchain|crypto(currency)?\b|web3|what is bitcoin/i,
    answer: 'A blockchain is a shared record of who owns what, kept by thousands of computers so nobody can quietly change it. Crypto is money that lives on one. Web3 just means apps built on top of these.' },
  { id: 'practice', match: /testnet|practice|fake money|try it|demo/i,
    answer: 'You can practise with pretend money first. Nothing you do with it has real value, so you can click around and make mistakes safely before using real funds.' },
  { id: 'bridge', match: /bridge|bridging/i,
    answer: 'A bridge moves your coins from one network to another. It is one of the riskiest things beginners do, so skip it at first. If you must, send a tiny test amount before the real one.' },
];

export function answerBasics(text: string): string | null {
  const t = text.trim();
  if (!t) return null;
  return BASICS.find((b) => b.match.test(t))?.answer ?? null;
}
