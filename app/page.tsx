'use client'

import { useState, useEffect, useRef } from 'react'

type Message = {
  id: number
  text: string
  sender: 'agent' | 'user'
  properties?: Property[]
}

type Property = {
  location: string
  price: string
  type: string
  benefit: string
}

type UserData = {
  purpose?: string
  location?: string
  budget?: string
  propertyType?: string
  timeline?: string
}

const SAMPLE_PROPERTIES: { [key: string]: Property[] } = {
  'buy-mumbai': [
    { location: 'Andheri West', price: '₹1.2 Cr', type: '2BHK', benefit: 'Near Metro Station' },
    { location: 'Powai', price: '₹1.8 Cr', type: '2BHK', benefit: 'Lake View, Ready to Move' },
    { location: 'Goregaon', price: '₹95 Lakh', type: '2BHK', benefit: 'New Project, Under Construction' }
  ],
  'rent-mumbai': [
    { location: 'Bandra West', price: '₹55,000/month', type: '2BHK', benefit: 'Fully Furnished, Near Sea' },
    { location: 'Andheri East', price: '₹35,000/month', type: '2BHK', benefit: 'Semi-Furnished, Metro Access' },
    { location: 'Malad', price: '₹28,000/month', type: '2BHK', benefit: 'Ready to Move, Gated Society' }
  ],
  'buy-bangalore': [
    { location: 'Whitefield', price: '₹85 Lakh', type: '2BHK', benefit: 'IT Hub, New Project' },
    { location: 'Indiranagar', price: '₹1.5 Cr', type: '3BHK', benefit: 'Premium Location, Ready to Move' },
    { location: 'Electronic City', price: '₹65 Lakh', type: '2BHK', benefit: 'Near Tech Parks' }
  ],
  'rent-bangalore': [
    { location: 'Koramangala', price: '₹40,000/month', type: '2BHK', benefit: 'Fully Furnished, Near Restaurants' },
    { location: 'HSR Layout', price: '₹32,000/month', type: '2BHK', benefit: 'Semi-Furnished, Parks Nearby' },
    { location: 'Marathahalli', price: '₹25,000/month', type: '2BHK', benefit: 'Budget Friendly, Good Connectivity' }
  ],
  'default': [
    { location: 'Prime Area', price: '₹1 Cr', type: '2BHK', benefit: 'Excellent Location' },
    { location: 'Developing Area', price: '₹75 Lakh', type: '2BHK', benefit: 'Growth Potential' },
    { location: 'Suburb', price: '₹60 Lakh', type: '2BHK', benefit: 'Peaceful & Affordable' }
  ]
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [currentStep, setCurrentStep] = useState(0)
  const [userData, setUserData] = useState<UserData>({})
  const [quickReplies, setQuickReplies] = useState<string[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  useEffect(() => {
    // Initial greeting
    setTimeout(() => {
      addAgentMessage(
        "Hi 👋 Welcome! I'll help you find the best property.\nLet's start with a few quick questions.",
        ['Buy', 'Rent']
      )
      setCurrentStep(1)
    }, 500)
  }, [])

  const addAgentMessage = (text: string, replies: string[] = [], properties?: Property[]) => {
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setMessages(prev => [...prev, {
        id: Date.now(),
        text,
        sender: 'agent',
        properties
      }])
      setQuickReplies(replies)
    }, 800)
  }

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      text,
      sender: 'user'
    }])
    setQuickReplies([])
  }

  const handleQuickReply = (reply: string) => {
    setInput('')
    handleSend(reply)
  }

  const getPropertiesKey = (purpose: string, location: string): string => {
    const purposeKey = purpose.toLowerCase()
    const locationLower = location.toLowerCase()

    if (locationLower.includes('mumbai') || locationLower.includes('andheri') ||
        locationLower.includes('bandra') || locationLower.includes('powai')) {
      return `${purposeKey}-mumbai`
    } else if (locationLower.includes('bangalore') || locationLower.includes('bengaluru') ||
               locationLower.includes('whitefield') || locationLower.includes('koramangala')) {
      return `${purposeKey}-bangalore`
    }
    return 'default'
  }

  const handleSend = (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText) return

    addUserMessage(messageText)
    setInput('')

    setTimeout(() => {
      processMessage(messageText)
    }, 300)
  }

  const processMessage = (text: string) => {
    const lowerText = text.toLowerCase()

    switch (currentStep) {
      case 1: // Purpose
        setUserData(prev => ({ ...prev, purpose: text }))
        addAgentMessage(
          'Great! Which location or area do you prefer?',
          ['Mumbai', 'Bangalore', 'Delhi', 'Pune', 'Other']
        )
        setCurrentStep(2)
        break

      case 2: // Location
        setUserData(prev => ({ ...prev, location: text }))
        if (lowerText.includes('buy')) {
          addAgentMessage(
            'Perfect! What is your budget range?',
            ['Under ₹50 Lakh', '₹50L - ₹1 Cr', '₹1-2 Cr', 'Above ₹2 Cr']
          )
        } else {
          addAgentMessage(
            'Perfect! What is your budget range?',
            ['Under ₹20k/month', '₹20-40k/month', '₹40-60k/month', 'Above ₹60k/month']
          )
        }
        setCurrentStep(3)
        break

      case 3: // Budget
        setUserData(prev => ({ ...prev, budget: text }))
        addAgentMessage(
          'Great! Property type?',
          ['1BHK', '2BHK', '3BHK', 'Villa', 'Plot', 'Commercial']
        )
        setCurrentStep(4)
        break

      case 4: // Property Type
        setUserData(prev => ({ ...prev, propertyType: text }))
        addAgentMessage(
          'When are you planning to finalize?',
          ['Immediate', '1-3 months', 'Just exploring']
        )
        setCurrentStep(5)
        break

      case 5: // Timeline
        setUserData(prev => {
          const newData = { ...prev, timeline: text }

          // Show summary
          setTimeout(() => {
            const summary = `Perfect 👍\n\nSo you're looking for a ${newData.propertyType} in ${newData.location} within ${newData.budget} for ${newData.purpose?.toLowerCase()}ing.`
            addAgentMessage(summary)

            // Show properties
            setTimeout(() => {
              const propertiesKey = getPropertiesKey(newData.purpose || 'buy', newData.location || '')
              const properties = SAMPLE_PROPERTIES[propertiesKey] || SAMPLE_PROPERTIES.default

              addAgentMessage(
                'Here are the best options matching your requirement 👇',
                ['Schedule Site Visit', 'Get More Details', 'Modify Search'],
                properties
              )
              setCurrentStep(6)
            }, 2000)
          }, 1000)

          return newData
        })
        break

      case 6: // After property suggestions
        if (lowerText.includes('site') || lowerText.includes('visit') || lowerText.includes('schedule')) {
          addAgentMessage(
            'Excellent! 🎉\n\nI will arrange a site visit for you.\n\nOur team will contact you within 24 hours to confirm the date and time.\n\nMay I have your contact number?',
            []
          )
          setCurrentStep(7)
        } else if (lowerText.includes('detail') || lowerText.includes('more')) {
          addAgentMessage(
            'Sure! I can share:\n\n📋 Floor plans\n📸 More photos\n📍 Exact location\n💰 Payment plans\n\nWhich property interests you the most? (1, 2, or 3)',
            ['Property 1', 'Property 2', 'Property 3']
          )
        } else if (lowerText.includes('modify') || lowerText.includes('change')) {
          setCurrentStep(1)
          setUserData({})
          addAgentMessage(
            'No problem! Let\'s start fresh.\n\nAre you looking to Buy or Rent?',
            ['Buy', 'Rent']
          )
        } else if (lowerText.includes('later') || lowerText.includes('think')) {
          addAgentMessage(
            'Sure, take your time! 😊\n\nFeel free to reach out anytime. Would you like me to send you these details on WhatsApp?',
            ['Yes, Send on WhatsApp', 'No, Thanks']
          )
        } else {
          addAgentMessage(
            'I can help you with:\n\n✅ Schedule a site visit\n✅ Get more property details\n✅ Modify your search\n\nWhat would you like to do?',
            ['Schedule Site Visit', 'Get More Details', 'Modify Search']
          )
        }
        break

      case 7: // Contact collection
        if (/\d{10}/.test(text)) {
          addAgentMessage(
            '🎉 Perfect! Thank you!\n\nYour site visit request has been registered.\n\nOur property consultant will call you soon to finalize the schedule.\n\nLooking forward to helping you find your dream property! 🏡',
            []
          )
          setCurrentStep(8)
        } else {
          addAgentMessage(
            'Please share a valid 10-digit mobile number so we can reach you.',
            []
          )
        }
        break

      case 8: // Conversation ended
        addAgentMessage(
          'Is there anything else I can help you with?',
          ['Start New Search', 'Talk to Agent']
        )
        break

      default:
        addAgentMessage(
          'I\'m here to help! Would you like to search for properties?',
          ['Yes, Let\'s Start']
        )
    }
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        🏡 Real Estate Agent
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message ${msg.sender}`}>
            <div className="message-bubble">
              {msg.text.split('\n').map((line, i) => (
                <div key={i}>{line}</div>
              ))}

              {msg.properties && (
                <div>
                  {msg.properties.map((prop, idx) => (
                    <div key={idx} className="property-card">
                      <div className="property-title">
                        {idx + 1}. {prop.location}
                      </div>
                      <div className="property-detail">
                        💰 {prop.price} • 🏠 {prop.type}
                      </div>
                      <div className="property-detail">
                        ✨ {prop.benefit}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message agent">
            <div className="typing-indicator">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {quickReplies.length > 0 && (
        <div className="quick-replies">
          {quickReplies.map((reply, idx) => (
            <button
              key={idx}
              className="quick-reply-btn"
              onClick={() => handleQuickReply(reply)}
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-container">
        <div className="chat-input-wrapper">
          <input
            type="text"
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
          />
          <button
            className="send-btn"
            onClick={() => handleSend()}
            disabled={!input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
