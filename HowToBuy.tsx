import React, { useState } from 'react';
import { 
  Wallet, 
  ArrowRight, 
  CheckCircle2, 
  ExternalLink, 
  Copy, 
  ChevronDown, 
  ChevronUp,
  AlertCircle,
  Coins,
  Shield,
  Clock,
  Gift,
  Users,
  HelpCircle
} from 'lucide-react';

const HowToBuy: React.FC = () => {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const steps = [
    {
      number: 1,
      title: "Install Phantom Wallet",
      description: "Download and install the Phantom wallet browser extension",
      icon: <Wallet className="w-8 h-8" />,
      details: [
        "Visit phantom.app or search 'Phantom Wallet' in your browser's extension store",
        "Click 'Add to Chrome' (or your browser)",
        "Create a new wallet or import an existing one",
        "IMPORTANT: Write down your 12-word recovery phrase and store it safely offline",
        "Set a strong password for your wallet"
      ],
      links: [
        { label: "Download Phantom", url: "https://phantom.app" },
        { label: "Chrome Extension", url: "https://chrome.google.com/webstore/detail/phantom/bfnaelmomeimhlpmgjnjophhpkkoljpa" }
      ],
      warning: "Never share your recovery phrase or private key with anyone!"
    },
    {
      number: 2,
      title: "Get SOL (Solana)",
      description: "You need SOL to purchase WRC tokens",
      icon: <Coins className="w-8 h-8" />,
      details: [
        "Open your Phantom wallet and copy your wallet address",
        "Buy SOL from a cryptocurrency exchange (Binance, Coinbase, FTX, etc.)",
        "Withdraw SOL to your Phantom wallet address",
        "Wait for the transaction to confirm (usually 1-2 minutes)",
        "For testing: Use Solana Devnet Faucet to get free test SOL"
      ],
      links: [
        { label: "Binance", url: "https://www.binance.com" },
        { label: "Coinbase", url: "https://www.coinbase.com" },
        { label: "Devnet Faucet (Testing)", url: "https://faucet.solana.com" }
      ],
      tip: "Keep some extra SOL for transaction fees (0.01 SOL is usually enough)"
    },
    {
      number: 3,
      title: "Connect to WRC Platform",
      description: "Connect your Phantom wallet to our presale platform",
      icon: <Shield className="w-8 h-8" />,
      details: [
        "Visit our official website: wrc-presale-app.netlify.app",
        "Click the 'Connect Wallet' button in the top right corner",
        "Phantom will pop up asking for permission - click 'Connect'",
        "Sign the authentication message to verify your wallet ownership",
        "You're now logged in! You'll see your dashboard"
      ],
      links: [
        { label: "WRC Presale Platform", url: "https://wrc-presale-app.netlify.app" }
      ],
      warning: "Always verify you're on the official website before connecting!"
    },
    {
      number: 4,
      title: "Buy WRC Tokens",
      description: "Purchase WRC tokens with your SOL",
      icon: <Gift className="w-8 h-8" />,
      details: [
        "Navigate to the 'Buy' tab in your dashboard",
        "Enter the amount of SOL you want to spend",
        "The calculator will show how many WRC tokens you'll receive",
        "You'll automatically get a 5% bonus on all purchases!",
        "(Optional) Enter a referral code if you have one",
        "(Optional) Specify a different payout wallet address",
        "Click 'Buy WRC' to proceed",
        "Confirm the transaction in your Phantom wallet",
        "Wait for blockchain confirmation (usually 30 seconds)",
        "Your WRC tokens will appear in your balance!"
      ],
      tip: "Current rate: 1 SOL = 2,000 WRC + 5% bonus = 2,100 WRC total"
    },
    {
      number: 5,
      title: "Verify Your Purchase",
      description: "Check your transaction and token balance",
      icon: <CheckCircle2 className="w-8 h-8" />,
      details: [
        "Your new WRC balance is displayed on the dashboard",
        "View transaction history in the 'Overview' tab",
        "Each transaction shows the Solana transaction hash",
        "Click the hash to verify on Solana Explorer",
        "Your tokens are safely stored in our secure database"
      ],
      links: [
        { label: "Solana Explorer", url: "https://explorer.solana.com" }
      ]
    }
  ];

  const faqs = [
    {
      question: "What is the minimum amount I can buy?",
      answer: "The minimum purchase is 0.1 SOL, which gives you approximately 210 WRC tokens (including the 5% bonus)."
    },
    {
      question: "What is the maximum amount I can buy?",
      answer: "The maximum purchase per transaction is 100 SOL. You can make multiple purchases if you want to buy more."
    },
    {
      question: "How does the 5% bonus work?",
      answer: "Every purchase automatically receives a 5% bonus. For example, if you buy 2,000 WRC worth of tokens, you'll receive 2,100 WRC (2,000 + 100 bonus)."
    },
    {
      question: "What is a referral code and how do I use it?",
      answer: "A referral code is a unique 6-character code from an existing user. Enter it when buying to help them earn 5% commission. You can also get your own code in the 'Referrals' tab to share with friends."
    },
    {
      question: "Can I receive tokens in a different wallet?",
      answer: "Yes! During purchase, you can specify a 'Payout Wallet' address that's different from your connected wallet. This is useful for sending tokens to a hardware wallet or another address."
    },
    {
      question: "How long does a purchase take?",
      answer: "The Solana blockchain is very fast. Most purchases are confirmed within 30 seconds to 1 minute."
    },
    {
      question: "Are my tokens safe?",
      answer: "Yes! Your WRC balance is stored securely in our database. Every purchase is verified on the Solana blockchain to prevent fraud. You can view your transaction hash on Solana Explorer."
    },
    {
      question: "What happens after the presale ends?",
      answer: "After the presale, WRC tokens will be distributed and listed on exchanges. You'll be able to withdraw your tokens to your wallet and trade them."
    },
    {
      question: "I don't see my tokens after purchase. What should I do?",
      answer: "First, wait 1-2 minutes for confirmation. Then refresh the page. If tokens still don't appear, check your transaction on Solana Explorer. If the transaction is confirmed but tokens aren't showing, contact our support team."
    },
    {
      question: "What network should I use - Devnet or Mainnet?",
      answer: "Currently, we're on Solana Devnet for testing. Make sure your Phantom wallet is set to Devnet. When we launch on Mainnet, we'll announce it and update the platform."
    }
  ];

  const presaleInfo = {
    rate: "1 SOL = 2,000 WRC",
    bonus: "5% on all purchases",
    minBuy: "0.1 SOL",
    maxBuy: "100 SOL",
    network: "Solana (Devnet)"
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center font-bold text-lg">
              W
            </div>
            <span className="text-xl font-bold">WRC Presale</span>
          </div>
          <a 
            href="https://wrc-presale-app.netlify.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg font-semibold hover:opacity-90 transition flex items-center gap-2"
          >
            Buy Now <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            How to Buy WRC Tokens
          </h1>
          <p className="text-xl text-gray-400 mb-8">
            Complete step-by-step guide to purchasing WRC tokens during the presale
          </p>
          
          {/* Quick Info Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
            {Object.entries(presaleInfo).map(([key, value]) => (
              <div key={key} className="bg-slate-800/50 rounded-xl p-4 border border-white/10">
                <div className="text-xs text-gray-500 uppercase mb-1">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="text-emerald-400 font-semibold">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">Follow These 5 Easy Steps</h2>
          
          <div className="space-y-6">
            {steps.map((step, index) => (
              <div 
                key={step.number}
                className="bg-slate-800/50 rounded-2xl border border-white/10 overflow-hidden hover:border-emerald-500/30 transition"
              >
                {/* Step Header */}
                <div className="p-6 flex items-start gap-4">
                  <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-400">
                    {step.icon}
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="w-8 h-8 rounded-full bg-emerald-500 text-white text-sm font-bold flex items-center justify-center">
                        {step.number}
                      </span>
                      <h3 className="text-xl font-bold">{step.title}</h3>
                    </div>
                    <p className="text-gray-400">{step.description}</p>
                  </div>
                </div>

                {/* Step Details */}
                <div className="px-6 pb-6">
                  <div className="bg-slate-900/50 rounded-xl p-4">
                    <h4 className="font-semibold mb-3 text-sm text-gray-400 uppercase tracking-wide">
                      Detailed Instructions
                    </h4>
                    <ol className="space-y-2">
                      {step.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300">{detail}</span>
                        </li>
                      ))}
                    </ol>

                    {/* Links */}
                    {step.links && step.links.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/10">
                        <h5 className="text-sm text-gray-400 mb-2">Useful Links:</h5>
                        <div className="flex flex-wrap gap-2">
                          {step.links.map((link, i) => (
                            <a
                              key={i}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 rounded-lg text-sm text-emerald-400 hover:bg-slate-600 transition"
                            >
                              {link.label}
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Warning */}
                    {step.warning && (
                      <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <span className="text-red-300 text-sm">{step.warning}</span>
                      </div>
                    )}

                    {/* Tip */}
                    {step.tip && (
                      <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-3">
                        <Gift className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span className="text-emerald-300 text-sm">{step.tip}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Arrow to next step */}
                {index < steps.length - 1 && (
                  <div className="flex justify-center pb-4">
                    <ArrowRight className="w-6 h-6 text-gray-600 rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Referral Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-emerald-500/10 to-teal-500/10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <Users className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Earn with Referrals</h2>
            <p className="text-gray-400">Invite friends and earn 5% commission on their purchases</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-800/50 rounded-xl p-6 border border-white/10 text-center">
              <div className="text-3xl font-bold text-emerald-400 mb-2">1</div>
              <h3 className="font-semibold mb-2">Get Your Code</h3>
              <p className="text-sm text-gray-400">Find your unique referral code in the Referrals tab</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-6 border border-white/10 text-center">
              <div className="text-3xl font-bold text-emerald-400 mb-2">2</div>
              <h3 className="font-semibold mb-2">Share with Friends</h3>
              <p className="text-sm text-gray-400">Send your link: wrc-presale-app.netlify.app?ref=YOURCODE</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-6 border border-white/10 text-center">
              <div className="text-3xl font-bold text-emerald-400 mb-2">3</div>
              <h3 className="font-semibold mb-2">Earn Commission</h3>
              <p className="text-sm text-gray-400">Get 5% WRC for every purchase they make</p>
            </div>
          </div>
        </div>
      </section>

      {/* Staking Preview */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <Clock className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Stake Your WRC</h2>
            <p className="text-gray-400">Earn passive income by staking your tokens</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { period: "Flexible", apy: "4%", lock: "No lock" },
              { period: "30 Days", apy: "8%", lock: "30 day lock" },
              { period: "90 Days", apy: "12%", lock: "90 day lock" },
              { period: "180 Days", apy: "25%", lock: "180 day lock" }
            ].map((plan) => (
              <div key={plan.period} className="bg-slate-800/50 rounded-xl p-4 border border-white/10 text-center">
                <div className="text-2xl font-bold text-emerald-400 mb-1">{plan.apy}</div>
                <div className="font-semibold mb-1">{plan.period}</div>
                <div className="text-xs text-gray-500">{plan.lock}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-4 bg-slate-900/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <HelpCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Frequently Asked Questions</h2>
            <p className="text-gray-400">Everything you need to know about buying WRC</p>
          </div>
          
          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div 
                key={index}
                className="bg-slate-800/50 rounded-xl border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full p-4 text-left flex items-center justify-between hover:bg-slate-700/30 transition"
                >
                  <span className="font-semibold pr-4">{faq.question}</span>
                  {expandedFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                {expandedFaq === index && (
                  <div className="px-4 pb-4">
                    <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Buy WRC?</h2>
          <p className="text-gray-400 mb-8">
            Join thousands of investors in the WRC presale. Don't miss your chance to be early!
          </p>
          <a 
            href="https://wrc-presale-app.netlify.app" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl font-bold text-lg hover:opacity-90 transition shadow-lg shadow-emerald-500/25"
          >
            Start Buying Now <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4">
        <div className="max-w-4xl mx-auto text-center text-gray-500 text-sm">
          <p>© 2024 WRC Protocol. All rights reserved.</p>
          <p className="mt-2">
            Always verify you're on the official website before connecting your wallet.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HowToBuy;
