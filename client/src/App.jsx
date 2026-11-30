import React, { useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Login from './pages/Login'
import Feed from './pages/Feed'
import Messages from './pages/Messages'
import ChatBox from './pages/ChatBox'
import Connections from './pages/Connections'
import Discover from './pages/Discover'
import Profile from './pages/Profile'
import CreatePost from './pages/CreatePost'
import {useUser, useAuth} from '@clerk/clerk-react'
import Layout from './pages/Layout'
import toast, {Toaster} from 'react-hot-toast'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchUser } from './features/user/userSlice'
import { fetchConnections } from './features/connections/connectionsSlice'
import { addMessage } from './features/messages/messagesSlice'
import Notification from './components/Notification'
import api from './api/axios'

const App = () => {
  const {user} = useUser()
  const {getToken } = useAuth()
  const {pathname} = useLocation()
  const pathnameRef = useRef(pathname)

  const dispatch = useDispatch()

  useEffect(()=>{
    const fetchData = async () => {
      if(user){
      const token = await getToken()
      dispatch(fetchUser(token))
      dispatch(fetchConnections(token))
      }
    }
    fetchData()
    
  },[user, getToken, dispatch])

  useEffect(()=>{
    pathnameRef.current = pathname
  },[pathname])

  useEffect(()=>{
    if(!user) return
    let eventSource
    let retry
    let cancelled = false

    // The stream needs a short-lived ticket, so every (re)connect fetches a fresh one
    const connect = async ()=>{
      try{
        const token = await getToken()
        const { data } = await api.post('/api/message/stream-ticket', {}, { headers: { Authorization: `Bearer ${token}` } })
        if(cancelled || !data.success) return
        eventSource = new EventSource(import.meta.env.VITE_BASEURL + '/api/message/stream?ticket=' + encodeURIComponent(data.ticket))

        eventSource.onmessage = (event)=>{
          const message = JSON.parse(event.data)

          if(pathnameRef.current === ('/messages/' + message.from_user_id._id)){
            dispatch(addMessage(message))
          }else{
            toast.custom((t)=>(
              <Notification t={t} message={message}/>
            ), {position: "bottom-right"})
          }
        }
        eventSource.onerror = ()=>{
          eventSource.close()
          if(!cancelled) retry = setTimeout(connect, 3000)
        }
      }catch{
        if(!cancelled) retry = setTimeout(connect, 5000)
      }
    }
    connect()

    return ()=>{
      cancelled = true
      clearTimeout(retry)
      eventSource?.close()
    }
  },[user, getToken, dispatch])
  
  return (
    <>
      <Toaster />
      <Routes>
        <Route path='/' element={ !user ? <Login /> : <Layout/>}>
          <Route index element={<Feed/>}/>
          <Route path='messages' element={<Messages/>}/>
          <Route path='messages/:userId' element={<ChatBox/>}/>
          <Route path='connections' element={<Connections/>}/>
          <Route path='discover' element={<Discover/>}/>
          <Route path='profile' element={<Profile/>}/>
          <Route path='profile/:profileId' element={<Profile/>}/>
          <Route path='create-post' element={<CreatePost/>}/>
        </Route>
      </Routes>
    </>
  )
}

export default App
