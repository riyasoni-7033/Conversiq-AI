import React, { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useSelector } from 'react-redux'
import { useChat } from '../hooks/useChat'
import remarkGfm from 'remark-gfm'


const Dashboard = () => {
  const chat = useChat()
  const [ chatInput, setChatInput ] = useState('')
  const [ sidebarOpen, setSidebarOpen ] = useState(true)
  const [ hideChatList, setHideChatList ] = useState(false)
  const [ inviteEmail, setInviteEmail ] = useState('')
  const [ showInviteModal, setShowInviteModal ] = useState(false)
  const [ isAITyping, setIsAITyping ] = useState(false)
  const chats = useSelector((state) => state.chat.chats)
  const currentChatId = useSelector((state) => state.chat.currentChatId)
  const messagesEndRef = React.useRef(null)

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [chats, currentChatId])

  const formatChatTitle = (title) => {
    if (!title) return ''
    return title.replace(/\*+/g, '').trim()
  }

  useEffect(() => {
    chat.initializeSocketConnection()
    chat.handleGetChats()
  }, [])

  const handleSubmitMessage = async (event) => {
    event.preventDefault()

    const trimmedMessage = chatInput.trim()
    if (!trimmedMessage) {
      return
    }

    setChatInput('')

    let targetChatId = currentChatId

    if (!targetChatId) {
      targetChatId = chat.handleCreateNewChat()
    }

    // Display user message instantly
    chat.handleAddUserMessage(targetChatId, trimmedMessage)

    const result = await chat.handleSendMessage({ message: trimmedMessage, chatId: currentChatId || null })
    if (!result) {
      return
    }

    const { chatId, aiMessage, chat: responseChat } = result

    if (!currentChatId && responseChat && responseChat._id && responseChat._id !== targetChatId) {
      chat.handleReplaceChatId(targetChatId, responseChat._id)
      targetChatId = responseChat._id
    }

    // Show AI thinking indicator briefly (0.5 sec), then add message
    setIsAITyping(true)
    setTimeout(() => {
      setIsAITyping(false)
      chat.handleAddAIMessage(targetChatId, aiMessage)
    }, 500)
  }

  const openChat = (chatId) => {
    chat.handleOpenChat(chatId,chats)
  }

  const handleCreateNewChat = () => {
    chat.handleCreateNewChat()
  }

  const handleRenameChat = (chatId, currentTitle) => {
    const newTitle = window.prompt('Enter new chat title:', currentTitle)
    if (newTitle && newTitle.trim()) {
      chat.handleRenameChat(chatId, newTitle.trim())
    }
  }

  const handleDeleteChat = async (chatId, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this chat?')) return

    await chat.handleDeleteChat(chatId)
  }

  const handleInvite = async () => {
    if (!inviteEmail.trim()) {
      alert('Please enter an email address')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) {
      alert('Please enter a valid email address')
      return
    }
    chat.handleInviteUser?.(inviteEmail, currentChatId)
    setInviteEmail('')
    setShowInviteModal(false)
    alert(`Invitation sent to ${inviteEmail}`)
  }

  return (
    <main className='relative min-h-screen app-shell text-white'>
      <div className='absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top,_rgba(154,119,255,0.3),_transparent_45%)]' />
      <div className='absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_bottom,_rgba(94,228,255,0.28),_transparent_55%)]' />

      <header className='relative z-10 border-b border-white/10 bg-black/30 px-4 py-3 backdrop-blur-md md:px-8'>
        <div className='mx-auto flex w-full max-w-[1240px] items-center justify-between'>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-fuchsia-500 via-cyan-400 to-sky-400 text-sm font-bold text-white shadow-lg shadow-cyan-500/50 animate-pulse'>🤖</div>
            <div>
              <h1 className='text-xl font-extrabold tracking-tight'>Conversiq AI</h1>
              <p className='text-xs text-slate-300'>Premium AI</p>
            </div>
          </div>
          <nav className='hidden items-center gap-6 text-sm text-slate-200 md:flex'>
            <span className='cursor-pointer font-semibold text-white hover:text-cyan-300'>Chat</span>
          </nav>
          <div className='hidden items-center gap-3 md:flex'>
            <button onClick={() => setShowInviteModal(true)} className='rounded-full border border-cyan-300/50 bg-cyan-400/20 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-400/40'>Invite</button>
          </div>
        </div>
      </header>

      <section className='relative z-10 mx-auto mt-6 flex h-[calc(100vh-88px)] max-w-[1240px] gap-4 px-3 pb-4 md:px-0'>
        <aside className={`transition-all duration-300 ${sidebarOpen ? 'w-80 md:flex' : 'w-20 md:flex'} h-full shrink-0 space-y-4 rounded-3xl border border-white/20 bg-[#070b1a]/85 p-4 shadow-[0_4px_30px_rgba(0,0,0,0.25)] hidden md:flex md:flex-col`}>
          {sidebarOpen ? (
            <>
              <div className='flex items-center justify-between gap-2'>
                <h2 className='text-lg font-bold'>Chats</h2>
                <div className='flex flex-wrap gap-1'>
                  <button onClick={handleCreateNewChat} className='rounded-lg border border-cyan-300/50 bg-cyan-400/20 px-3 py-1 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/40'>+ New</button>
                  <button onClick={() => setHideChatList((prev) => !prev)} className='rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20'>
                    {hideChatList ? 'Show Chats' : 'Hide Chats'}
                  </button>
                  <button onClick={() => setSidebarOpen(false)} className='rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-xs font-semibold text-white hover:bg-white/20'>−</button>
                </div>
              </div>
              <div className='flex-1 space-y-2 overflow-y-auto pr-1'>
                {hideChatList ? (
                  <div className='rounded-xl border border-dashed border-white/20 bg-black/30 p-4 text-sm text-slate-300'>
                    Previous chats hidden. Click "Show Chats" to reveal your chat history.
                  </div>
                ) : (
                  Object.values(chats).map((chat,index) => (
                    <div key={index} className='group relative'>
                      <button
                        type='button'
                        onClick={() => openChat(chat.id)}
                        className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${chat.id === currentChatId ? 'border-cyan-300 bg-[#1b2b50]/80 text-white' : 'border-white/10 bg-transparent text-slate-200 hover:bg-white/10 hover:text-white'}`}
                      >
                        {formatChatTitle(chat.title) || 'New Chat ' + (index + 1)}
                      </button>
                      <button
                        onClick={(e) => handleRenameChat(chat.id, formatChatTitle(chat.title))}
                        className='absolute right-10 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600/80 p-2 text-white opacity-0 transition hover:bg-blue-700 group-hover:opacity-100'
                        aria-label={`Rename ${formatChatTitle(chat.title) || 'chat'}`}
                      >
                        ✎
                      </button>
                      <button
                        onClick={(e) => handleDeleteChat(chat.id, e)}
                        className='absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-red-500/80 p-2 text-white opacity-0 transition hover:bg-red-600 group-hover:opacity-100'
                        aria-label={`Delete ${formatChatTitle(chat.title) || 'chat'}`}
                      >
                        <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' className='h-4 w-4 fill-current'>
                          <path d='M9 3V4H4V6H5V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V6H20V4H15V3H9ZM7 6H17V19H7V6ZM9 8V17H11V8H9ZM13 8V17H15V8H13Z' />
                        </svg>
                      </button>
                    </div>
                ))
                )}
              </div>
            </>
          ) : (
            <button onClick={() => setSidebarOpen(true)} className='flex flex-col items-center gap-2 pt-4'>
              <span className='text-xs font-semibold text-slate-300 text-center'>Your chats</span>
              <span className='text-lg text-slate-400'>›</span>
            </button>
          )}
        </aside>

        <article className='flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-white/20 bg-[#0b1635]/75 p-4 shadow-[0_20px_40px_rgba(0,0,0,0.25)]'>
          <header className='mb-3 flex items-center justify-between border-b border-white/10 pb-3 text-sm text-slate-300'>
            <div>
              <h2 className='text-xl font-bold text-white'>{formatChatTitle(chats[currentChatId]?.title) || 'Casual Greeting Chat'}</h2>
            </div>
            <div className='flex items-center gap-2'>
              <span className='rounded-xl bg-cyan-400/10 px-2 py-1 text-xs text-cyan-100'>Connected</span>
            </div>
          </header>

          <div className='messages mb-3 flex-1 space-y-3 overflow-y-auto pr-2'>
            {chats[currentChatId]?.messages?.map((message, i) => (
              <div key={i} className={`max-w-[86%] rounded-2xl px-4 py-3 text-base leading-relaxed ${message.role === 'user' ? 'ml-auto rounded-br-none bg-cyan-500/20 text-white' : 'mr-auto rounded-bl-none bg-white/10 text-slate-100'}`}>
                {message.role === 'user' ? message.content : <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>}
              </div>
            ))}
            {isAITyping && (
              <div className='mr-auto max-w-[64%] rounded-2xl bg-white/10 px-4 py-3 text-base text-slate-200'>
                AI is thinking<span className='animate-pulse'>...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmitMessage} className='mt-auto flex gap-3 rounded-2xl border border-white/15 bg-[#091a36]/80 p-3'>
            <input
              type='text'
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder='Ask Conversiq AI anything...'
              className='w-full rounded-xl border border-white/10 bg-transparent px-4 py-2 text-sm text-white outline-none placeholder:text-slate-400 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40'
            />
            <button
              type='submit'
              className='rounded-xl glow-button px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40'
              disabled={!chatInput.trim()}
            >
              Send
            </button>
          </form>
        </article>
      </section>

      {showInviteModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur'>
          <div className='w-full max-w-md rounded-3xl glow-card p-6'>
            <h2 className='mb-4 text-2xl font-bold text-white'>Invite Collaborator</h2>
            <p className='mb-4 text-sm text-slate-300'>Invite a friend to collaborate on this chat.</p>
            <input
              type='email'
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder='friend@example.com'
              className='w-full rounded-xl light-border bg-[#111b33]/85 px-4 py-3 text-white outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/40 mb-4'
              onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
            />
            <div className='flex gap-3'>
              <button
                onClick={handleInvite}
                className='flex-1 rounded-xl glow-button px-4 py-3 text-base font-bold'
              >
                Send Invite
              </button>
              <button
                onClick={() => {
                  setShowInviteModal(false)
                  setInviteEmail('')
                }}
                className='flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-base font-bold text-white hover:bg-white/20'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Dashboard
