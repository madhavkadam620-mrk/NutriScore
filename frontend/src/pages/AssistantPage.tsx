import React, { useState } from 'react';
import { Bot, Send, User } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { mlService } from '../services/ml.service';
import { productService } from '../services/product.service';
import { getApiErrorMessage } from '../services/api.service';
import { Button } from '../components/ui/Button';

export const AssistantPage: React.FC = () => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your NutriScan AI Nutritional Assistant. You can ask me questions about food labels, Nutri-Score 2023 calculations, allergen safety, or healthier substitutes.',
    },
  ]);
  const [input, setInput] = useState('');

  const [barcode, setBarcode] = useState('');
  const [busy, setBusy] = useState(false);
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault(); if (!input.trim() || busy || !barcode.trim()) return;
    const query = input.trim(); setInput(''); setBusy(true);
    setMessages(prev => [...prev, {role:'user',text:query}]);
    try {
      const product = await productService.getProductByBarcode(barcode.trim());
      const nf = product.nutrition_facts.find(n => n.per_100g);
      const answer = await mlService.queryAssistant(query, {name:product.name,nutrition_facts:nf,allergens:product.allergens,additives:product.additives});
      setMessages(prev => [...prev,{role:'assistant',text:answer}]);
    } catch(e) { setMessages(prev => [...prev,{role:'assistant',text:getApiErrorMessage(e)}]); }
    finally {setBusy(false);}
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Conversational AI Assistant</h1>
          <p className="mt-1 text-sm text-slate-500">
            Explainable conversational agent grounded in official nutrition science and product knowledge.
          </p>
        </div>
        <span className="rounded bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-900">Rule-based product assistant</span>
      </div>

      <label className="block">Product barcode <input className="border rounded p-2" value={barcode} onChange={e=>setBarcode(e.target.value)} placeholder="Enter barcode" /></label>
      <Card className="flex flex-col h-[600px]">
        <CardHeader className="border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-sm">NutriScan Nutritional Copilot</CardTitle>
              <div className="text-2xs text-emerald-600 font-medium">Uses product data</div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-md rounded-xl p-3.5 text-sm ${
                  m.role === 'user'
                    ? 'bg-brand-800 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {m.text}
              </div>
              {m.role === 'user' && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-300 text-slate-700 text-xs">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </CardContent>

        <form onSubmit={handleSend} className="border-t border-slate-100 p-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about ingredients, Nutri-Score, or food substitutions..."
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <Button type="submit" disabled={!barcode.trim() || busy} isLoading={busy} size="sm" leftIcon={<Send className="h-4 w-4" />}>
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
};
