import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

function SlotCard({ slot, status, bookingTime, sizeType, incompatible }) {

  const navigate = useNavigate()
  const [timeLeft,setTimeLeft] = useState("")

  useEffect(()=>{

    if(status !== "Reserved" || !bookingTime){
      return
    }

    const interval = setInterval(()=>{

      const now = new Date().getTime()
      const booking = new Date(bookingTime).getTime()

      const diff = 1 * 60 * 1000 - (now - booking)

      if(diff <= 0){
        setTimeLeft("Expired")
        clearInterval(interval)
        return
      }

      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)

      setTimeLeft(
        `${minutes}:${seconds.toString().padStart(2,"0")} left`
      )

    },1000)

    return ()=>clearInterval(interval)

  },[bookingTime,status])

  const handleClick = ()=>{
    if (incompatible) return; // Prevent clicking if sizes mis-match

    if(status === "Available"){
      navigate(`/booking/${slot}`)
    }

  }

  return(
    <div
      className={`slot-card ${status.toLowerCase()} ${incompatible ? 'incompatible' : ''}`}
      onClick={handleClick}
      title={`${slot} - ${status} ${timeLeft ? '(' + timeLeft + ')' : ''}`}
    >
      <div className="slot-lines"></div>
      
      <span className="slot-id">{slot}</span>
      
      {/* Display Car if Occupied or Reserved */}
      {(status === "Occupied" || status === "Reserved") && (
          <div className="car-wrapper">
              <span className="car-graphic">🚘</span>
          </div>
      )}

      {status === "Reserved" && timeLeft && (
        <span className="timer tooltip-timer">{timeLeft}</span>
      )}
    </div>
  )
}

export default SlotCard