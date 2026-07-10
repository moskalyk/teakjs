# TeakJS
a frontend frmwrk with js class tmplte composition, OTAs, & db state mgmt

## features
1. simple html dom anchor compiling
2. jsx javascript components
3. async class functions
4. component composition classes
5. onchange input handler
6. db dynamic variables
7. live server reload

## example: composition

```js
const Newsletter = require('./Newsletter')

class IndexPage extends EventTarget {
	constructor(){
		super()
	}
	
	clckVal () {
		document.getElementById('role').value = 'Master Chief'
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
```

### TODOs
- [ ] abstracted features (i.e. composition & handlers (onclick & onchange) within eval) 
- [ ] OTA components
- [ ] user accepting testing (UAT)
