import { createSlice } from '@reduxjs/toolkit';


const chatSlice = createSlice({
    name: 'chat',
    initialState: {
        chats: {},
        currentChatId: null,
        isLoading: false,
        error: null,
    },
    reducers: {
        createNewChat: (state, action) => {
            const { chatId, title } = action.payload

            if (!state.chats[chatId]) {
                state.chats[chatId] = {
                    id: chatId,
                    title,
                    messages: [],
                    lastUpdated: new Date().toISOString(),
                }
            }
        },
        addNewMessage: (state, action) => {
            const { chatId, content, role } = action.payload
            state.chats[chatId].messages.push({ content, role })
        },
        addMessages: (state, action) => {
            const { chatId, messages } = action.payload
            state.chats[chatId].messages = messages
        },
        setChats: (state, action) => {
            state.chats = action.payload
        },
        setCurrentChatId: (state, action) => {
            state.currentChatId = action.payload
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload
        },
        setError: (state, action) => {
            state.error = action.payload
        },
        setChatTitle: (state, action) => {
            const { chatId, title } = action.payload
            if (state.chats[chatId]) {
                state.chats[chatId].title = title
            }
        },
        replaceChatId: (state, action) => {
            const { oldChatId, newChatId } = action.payload
            if (state.chats[oldChatId] && !state.chats[newChatId]) {
                state.chats[newChatId] = {
                    ...state.chats[oldChatId],
                    id: newChatId,
                }
                delete state.chats[oldChatId]
                if (state.currentChatId === oldChatId) {
                    state.currentChatId = newChatId
                }
            }
        },
        removeChat: (state, action) => {
            const chatId = action.payload
            if (state.chats[chatId]) {
                delete state.chats[chatId]
                if (state.currentChatId === chatId) {
                    const remainingIds = Object.keys(state.chats)
                    state.currentChatId = remainingIds.length ? remainingIds[0] : null
                }
            }
        },
    }
})

export const { setChats, setCurrentChatId, setLoading, setError, createNewChat, addNewMessage, addMessages, setChatTitle, replaceChatId, removeChat } = chatSlice.actions
export default chatSlice.reducer


// chats = {
//     "docker and AWS": {
//         messages: [
//             {
//                 role: "user",
//                 content: "What is docker?"
//             },
//             {
//                 role: "ai",
//                 content: "Docker is a platform that allows developers to automate the deployment of applications inside lightweight, portable containers. It provides an efficient way to package and distribute software, ensuring consistency across different environments."
//             }
//         ],
//         id: "docker and AWS",
//         lastUpdated: "2024-06-20T12:34:56Z",
//     }

// }
