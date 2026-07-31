# TeakJS
```
|꩜꩜꩜~~~~||~꩜~~~~⋄~~◴~~꩜~~~~|
|~~꩜~~◵~~~~꩜  ~~~~||~꩜   ~~~|
|~~~~꩜   ||~~◶~~꩜  ~~~⋄~~~~꩜|
```
a frontend frmwrk with js class tmplte composition, dynamic OTAs, & db state mgmt. shipped with live fronted server reload


## features
1. simple html dom anchor compiling
2. jsx javascript components
3. async class functions
4. component composition singleton classes & lists
5. onchange input handler (TODO: integrate)
6. db dynamic variables
7. live server reload

## example: composition

```js
const Newsletter = require('./Newsletter')

class IndexPage extends EventTarget {
	constructor(){
		super()
	}
	
	async clckVal (self) {
		document.getElementById('role').value = 'Master Chief'
	}
	
	publicMembers () {
		return []
	}
	
	async view() {
		return <>
			<div>
                <p>fe hell gone (^if -you *want)</p>
                <Newsletter key={1}/>
                <br/>
                <p id='role'>MC</p>
                <button onclick="this.clckVal">clck</button>
			</div>
		</>
	} 
}

module.exports = IndexPage
```

## example: dynamics dom updating

```js
class Newsletter extends EventTarget {
	constructor(){
		super()
	}
	
	async saveClck (self) {
        await db.put('email', document.getElementById('email').value)
	}
	
	publicMembers () {
		return []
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
```

## example: class tmplt list rendering

```js
....Contact

class Contacts extends EventTarget {
	contactList
	constructor(){
		super()
		
		setTimeout(() => {
			this.contactList = await contacts.reduce(async (accumulatorV, r, index) => {
				return await Promise.resolve(accumulatorV) + <Contact key={r.patp} number={r.number}/>
			}, '')
			this.dispatchEvent(new Event('dynamics'))
		}, 0)

	}
	
	publicMembers () {
		return [this.contactList]
	}
	
	async view() {
		return <>
			<div>
				<input>
				\$\{this.publicMembers()[0]\}
			</div>
		</>
	} 
}

module.exports = Contacts
```

### TODOs
- [ ] OTA components
- [ ] user accepting testing (UAT)
