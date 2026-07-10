let newsletter0;

function runner() {
	eval(`
	 class Newsletter extends EventTarget {
	constructor(){
		super()
	}
	
	async saveClck() {
        await db.put('email', document.getElementById('email').value)
	}
	
	
	async view (onload, registration) {
		return \`
			<div>
				<input>
				<input id='email' value=""></input>
                <button onclick="(async (self) => {
        await db.put('email', document.getElementById('email').value)
	})(\'\$\{this.publicMembers().filter((el,i) => !RegExp.prototype.test.bind(/(<([^>]+)>)/i)(el) )\}\')">save clck</button>
                \$\{await db.get('email', onload, registration)\}
			</div>
		\`
	} 
}


 

class IndexPage extends EventTarget {
	constructor(){
		super()
	}
	
	clckVal() {
		document.getElementById('role').value = 'Master Chief'
		alert('db call TODO')
	}
	
	async clckLstnr() {
        console.log('listening')
	}
	
	async view (onload, registration) {
		return \`
			<div>
                <p>fe hell gone (^if -you *want)</p>
                <Newsletter key={1}/>
                <br/>
                <p id='role'>MC</p>
                <button onclick="this.clckVal">clck w/ val</button>
                <button onclick="this.clckLstnr">clck w/ lstnr</button>
			</div>
		\`
	} 
}

Page

	
	
	const vf = new VFAASNet({protocol: 'ws', host: '127.0.0.1', port: 8081})

	db = {
		get: async (key, onload, registration) => {

			const promise = (onload) => {
				return new Promise((res, rej) => {
					let update = (datum) => {
					    // TODO: dispatch per component
					    newsletter0.dispatchEvent(new Event('dynamics'));
						res(datum.msg.value)	
									
						onload && vf.webSocket.send('update', JSON.stringify({status: 170, msg: {key: key, value: value}}))

					}			
					vf.aPath(update)
				})
			}
			
			if(onload && registration) {
				const pr = () => {
					return new Promise((res) => {
						const loadDatabase = (datum) => {
							setTimeout(() => {
								newsletter0.registration = true;
								newsletter0.dispatchEvent(new Event('dynamics'));
							}, 10)
							if('v' in datum.msg){
								res(datum.msg.v[key])

							} else {
									res(datum.msg.v[key])
							}
						}
						
						const onloadUpdate = (datum) => { 
				 			newsletter0.registration = true;
							newsletter0.dispatchEvent(new Event('dynamics'));
						}
						
						vf.aPath(onloadUpdate)
						vf.aPath(loadDatabase)
						
						setTimeout(() => {
							vf.webSocket.send('loadDatabase', JSON.stringify({ status: 139, msg: {key : key} }))
						}, 10)
					})
				}

				return await pr()
			}
			else if(!onload && registration) {
				return await promise(false)
			}
		},
		put: async (key, value) => {
			vf.webSocket.send('update', JSON.stringify({status: 170, msg: {key: key, value: value}}))
		}
	};
	
	
	vf.aBoot(({boot}) => {
	   vf.webSocket.send('client', JSON.stringify({status: 204, msg: 'msg send'}))
	});
	
	
	(async () => {
		let index = new Index();
		let newsletter0 = await (new Newsletter());

		const contents = await index.view();
		const element = document.getElementById('anchor');
		let main = contents;
		main = main.replaceAll("<Newsletter key={1}/>", await newsletter0.view(true, true))
		element.setHTMLUnsafe(main);
		
        newsletter0.addEventListener('dynamics', async (e) => {
		    const secondContents = await newsletter0.view(false, nl.registration)

		    const main = document.getElementById('anchor').replaceAll('<Newsletter key={1}/>', secondContents)
		    element.setHTMLUnsafe(main)
	    });
            
	})();
`)
};

(async () => {
	await runner();
})()
