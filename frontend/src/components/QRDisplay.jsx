import {QRCodeSVG} from "qrcode.react"

function QRDisplay({value}){

return(

<div className="qr-container">

<h3>Your Parking QR</h3>

<QRCodeSVG value={value} size={200}/>

<p>Show this QR at entry</p>

</div>

)

}

export default QRDisplay