import API from "../api/api"

export const bookSlot = (data)=>{
  return API.post("/book",data)
}

export const confirmParking = (data)=>{
  return API.post("/confirm",data)
}

export const leaveParking = (data)=>{
  return API.post("/leave",data)
}
export const getHistory = (userId)=>{
    return API.get("/history?userId="+userId)
}