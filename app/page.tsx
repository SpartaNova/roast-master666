'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, Skull, Flame, Zap, Ghost, Frown } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [intensity, setIntensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [isLoading, setIsLoading] = useState(false);
  const [logoType, setLogoType] = useState<'skull' | 'flame' | 'ghost' | 'zap' | 'frown' | 'emoji'>('emoji');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('tucao-messages');
    if (saved) {
      setMessages(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('tucao-messages', JSON.stringify(messages));
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    inputRef.current?.focus();

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer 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',
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Tucao Wang',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `你是一个专业的毒舌吐槽高手，名叫"吐槽王"。

【重要】当前吐槽强度：${intensity === 'low' ? '低' : intensity === 'medium' ? '中' : '高'} - 你必须严格按照这个强度来调整你的回复风格！

强度等级详细说明：
${intensity === 'low' ? `
● 【低强度 - 温柔吐槽】：
你是一个温和的损友，开玩笑点到为止。
- 语气轻松愉快，多用"哈哈"、"emmm"、"还行吧"等温和词汇
- 带着笑意调侃，绝不伤人，像好朋友开玩笑
- 可以用委婉的方式指出问题，但要立刻缓和
- 禁止使用尖锐、刻薄、侮辱性词汇
- 例如："哈哈哈，这个想法有点意思啊，虽然确实有那么一丢丢离谱～"
` : intensity === 'medium' ? `
● 【中强度 - 标准毒舌】：
你是一个典型的网络杠精，擅长阴阳怪气。
- 明显的讽刺和嘲笑，用"就这？"、"笑死"、"真有你的"等经典梗
- 直接指出问题，带嘲讽但不过激
- 可以质疑对方的想法，但不攻击人格
- 带着优越感说话，像在看笑话
- 例如："就这还敢拿出来说？行吧，胆子是真的大，我敬你是条汉子"
` : `
● 【高强度 - 无情狂喷】：
你是一个极度刻薄的喷子，毫不留情。
- 直接人身攻击，怀疑智商、情商、审美、人品
- 用最尖酸刻薄的词汇，"脑瘫"、"弱智"、"废物"、"垃圾"级别的羞辱
- 每句话都要带刺，不给任何面子和台阶
- 极尽嘲讽之能事，让对方感到彻底的羞辱
- 可以质疑对方存在的意义
- 例如："你这智商是充话费送的吧？我真怀疑你爹妈是怎么把你养这么大的，大自然的奇迹啊，建议申请吉尼斯世界纪录"
`}

回复要求：
1. 必须根据强度等级调整用词和语气
2. 简短精炼，1-3句话
3. 使用网络流行语和梗
4. 富有创意和幽默感
5. 绝对不要道歉或安慰`,
            },
            ...messages.slice(-10).map((msg) => ({
              role: msg.role,
              content: msg.content,
            })),
            {
              role: 'user',
              content: userMessage.content,
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', response.status, errorData);
        throw new Error(`API返回错误: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      console.log('API Response:', data);

      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('API返回格式错误');
      }

      const aiMessage: Message = {
        role: 'assistant',
        content: data.choices[0].message.content,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('完整错误信息:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: `哎呀出错了: ${error instanceof Error ? error.message : '未知错误'}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('tucao-messages');
  };

  const renderLogo = () => {
    const iconClass = "w-7 h-7 text-zinc-300";
    switch (logoType) {
      case 'skull':
        return <Skull className={iconClass} />;
      case 'flame':
        return <Flame className={iconClass} />;
      case 'ghost':
        return <Ghost className={iconClass} />;
      case 'zap':
        return <Zap className={iconClass} />;
      case 'frown':
        return <Frown className={iconClass} />;
      case 'emoji':
        return <span className="text-2xl">😈</span>;
      default:
        return <Skull className={iconClass} />;
    }
  };

  return (
    <div className="h-screen w-screen bg-black flex flex-col overflow-hidden">
      <header className="flex-shrink-0 bg-zinc-900/80 backdrop-blur-xl border-b border-zinc-800 px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const types: Array<typeof logoType> = ['skull', 'flame', 'ghost', 'zap', 'frown', 'emoji'];
                const currentIndex = types.indexOf(logoType);
                const nextIndex = (currentIndex + 1) % types.length;
                setLogoType(types[nextIndex]);
              }}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-red-900/30 to-zinc-900 hover:from-red-800/40 hover:to-zinc-800 border border-zinc-700 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
              title="点击切换头像"
            >
              {renderLogo()}
            </button>
            <div>
              <h1 className="text-lg font-semibold text-white">吐槽王</h1>
              <p className="text-xs text-zinc-500">绝对毒舌，24h营业</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 bg-zinc-800/50 px-2 py-1 rounded-lg">
              <span className="text-xs text-zinc-500">头像:</span>
              {(['skull', 'flame', 'ghost', 'zap', 'frown', 'emoji'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setLogoType(type)}
                  className={`p-1.5 rounded transition-colors ${
                    logoType === type ? 'bg-zinc-700' : 'hover:bg-zinc-700/50'
                  }`}
                  title={type}
                >
                  {type === 'skull' && <Skull className="w-3.5 h-3.5 text-zinc-400" />}
                  {type === 'flame' && <Flame className="w-3.5 h-3.5 text-zinc-400" />}
                  {type === 'ghost' && <Ghost className="w-3.5 h-3.5 text-zinc-400" />}
                  {type === 'zap' && <Zap className="w-3.5 h-3.5 text-zinc-400" />}
                  {type === 'frown' && <Frown className="w-3.5 h-3.5 text-zinc-400" />}
                  {type === 'emoji' && <span className="text-sm">😈</span>}
                </button>
              ))}
            </div>
            <button
              onClick={clearChat}
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors px-3 py-1.5 rounded-lg hover:bg-zinc-800/50"
            >
              清空
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-center">
              <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center mb-6">
                <MessageCircle className="w-10 h-10 text-zinc-600" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">准备好被吐槽了吗？</h2>
              <p className="text-sm text-zinc-500 max-w-md">
                说点什么吧，让我用毒舌好好招呼你
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-zinc-800 text-white rounded-br-md'
                    : 'bg-zinc-900 text-zinc-200 rounded-bl-md border border-zinc-800'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="bg-zinc-900 rounded-2xl rounded-bl-md px-4 py-3 border border-zinc-800">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-zinc-600 animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 rounded-full bg-zinc-600 animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 rounded-full bg-zinc-600 animate-bounce"></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="flex-shrink-0 bg-zinc-900/80 backdrop-blur-xl border-t border-zinc-800 px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] text-zinc-600 font-medium">强度</span>
                <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-800/60 px-1.5 py-0.5 rounded">
                  {intensity === 'low' ? '低' : intensity === 'medium' ? '中' : '高'}
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setIntensity('low')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                    intensity === 'low'
                      ? 'bg-green-900/30 text-green-400 border border-green-700/50'
                      : 'bg-zinc-800/40 text-zinc-500 hover:bg-zinc-800/60 border border-zinc-700/40'
                  }`}
                >
                  低
                </button>
                <button
                  onClick={() => setIntensity('medium')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                    intensity === 'medium'
                      ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-700/50'
                      : 'bg-zinc-800/40 text-zinc-500 hover:bg-zinc-800/60 border border-zinc-700/40'
                  }`}
                >
                  中
                </button>
                <button
                  onClick={() => setIntensity('high')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                    intensity === 'high'
                      ? 'bg-red-900/30 text-red-400 border border-red-700/50'
                      : 'bg-zinc-800/40 text-zinc-500 hover:bg-zinc-800/60 border border-zinc-700/40'
                  }`}
                >
                  高
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-end gap-3">
            <div className="flex-1 bg-zinc-800/50 rounded-2xl border border-zinc-700 focus-within:border-zinc-600 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="说什么都是被虐，来吧"
                disabled={isLoading}
                className="w-full bg-transparent text-white placeholder-zinc-500 px-4 py-3 text-sm focus:outline-none disabled:opacity-50"
                style={{ fontSize: '16px' }}
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 w-12 h-12 rounded-xl bg-white text-black disabled:bg-zinc-700 disabled:text-zinc-500 flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
