import { tavily as Tavily } from "@tavily/core"

const tavily = Tavily({  //current data ko btata hai jaise hm president name puche to current president ka name dega...
    apiKey: process.env.TAVILY_API_KEY, 
})


export const searchInternet = async ({ query }) => {
    const results = await tavily.search(query, {
        maxResults: 5,
    })

    console.log(JSON.stringify(results))

    return JSON.stringify(results)
}