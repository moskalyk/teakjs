class Newsletter extends EventTarget {
	constructor(){
		super()
	}
	
	async saveClck() {
        await db.put('email', document.getElementById('email').value)
	}
	
	@dynamics("email")
	async view() {
		return <>
			<div>
				<input>
				<input id='email' value=""></input>
                <button onclick="this.saveClck">save clck</button>
                {await db.get('email')}
			</div>
		</>
	} 
}

module.exports = Newsletter
