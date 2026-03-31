import { initializeSocketConnection } from "../service/chat.socket";
import { sendMessage, getChats, getMessages, deleteChat } from "../service/chat.api";
import { setChats, setCurrentChatId, setError, setLoading, createNewChat, addNewMessage, addMessages, setChatTitle, replaceChatId, removeChat } from "../chat.slice";
import { useDispatch, useSelector } from "react-redux";


export const useChat = () => {
    const dispatch = useDispatch()
    const chats = useSelector((state) => state.chat.chats)
    const currentChatId = useSelector((state) => state.chat.currentChatId)


    function handleAddUserMessage(chatId, message) {
        if (!chatId) {
            return null
        }
        dispatch(addNewMessage({
            chatId,
            content: message,
            role: 'user',
        }))
        dispatch(setCurrentChatId(chatId))
        return chatId
    }

    async function handleSendMessage({ message, chatId }) {
        dispatch(setLoading(true))
        try {
            const data = await sendMessage({ message, chatId })
            const { chat, aiMessage } = data

            const selectedChatId = chatId || (chat && chat._id)

            return { chatId: selectedChatId, aiMessage, chat }
        } catch (error) {
            console.error('Failed to send message', error)
            dispatch(setError('Failed to send message'))
            return null
        } finally {
            dispatch(setLoading(false))
        }
    }

    function handleAddAIMessage(chatId, aiMessage) {
        if (!aiMessage || !chatId) return
        dispatch(addNewMessage({
            chatId,
            content: aiMessage.content,
            role: aiMessage.role,
        }))
    }

    function handleCreateNewChat() {
        const newChatId = `chat-${Date.now()}`
        const nextNum = Object.keys(chats).length + 1
        const title = `New Chat ${nextNum}`
        dispatch(createNewChat({ chatId: newChatId, title }))
        dispatch(setCurrentChatId(newChatId))
        return newChatId
    }

    function handleRenameChat(chatId, newTitle) {
        if (!chatId || !newTitle || !newTitle.trim()) return
        dispatch(setChatTitle({ chatId, title: newTitle.trim() }))
    }

    async function handleGetChats() {
        dispatch(setLoading(true))
        const data = await getChats()
        const { chats } = data
        dispatch(setChats(chats.reduce((acc, chat) => {
            acc[chat._id] = {
                id: chat._id,
                title: chat.title,
                messages: [],
                lastUpdated: chat.updatedAt,
            }
            return acc
        }, {})))
        dispatch(setLoading(false))
    }

    async function handleOpenChat(chatId, chats) {

        console.log(chats[chatId]?.messages.length)

        if (chats[chatId]?.messages.length === 0) {
            const data = await getMessages(chatId)
            const { messages } = data

            const formattedMessages = messages.map(msg => ({
                content: msg.content,
                role: msg.role,
            }))

            dispatch(addMessages({
                chatId,
                messages: formattedMessages,
            }))
        }
        dispatch(setCurrentChatId(chatId))
    }

    function handleReplaceChatId(oldChatId, newChatId) {
        if (!oldChatId || !newChatId) return
        dispatch(replaceChatId({ oldChatId, newChatId }))
    }

    async function handleDeleteChat(chatId) {
        if (!chatId) return

        // Optimistic UI update: remove immediately and adjust current chat
        dispatch(removeChat(chatId))

        try {
            dispatch(setLoading(true))
            await deleteChat(chatId)
        } catch (error) {
            console.error('Delete chat failed', error)
            dispatch(setError('Could not delete chat'))
            // In case of failure, re-fetch chats to sync
            await handleGetChats()
        } finally {
            dispatch(setLoading(false))
        }
    }

    return {
        initializeSocketConnection,
        handleSendMessage,
        handleAddUserMessage,
        handleAddAIMessage,
        handleCreateNewChat,
        handleRenameChat,
        handleReplaceChatId,
        handleGetChats,
        handleOpenChat,
        handleDeleteChat,
    }

}
