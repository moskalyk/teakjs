const fs = require('fs')
const {open, writeFile} = require('node:fs/promises');

const getFileContents = async (filePath) => {
    const file = await open(filePath)

    const fh1 = await file.stat([])
    const buf1 = Buffer.alloc(fh1.size);
    const buffer1 = await file.read(buf1, 0, fh1.size, 0)
    const contents = buffer1.buffer.toString()

    return contents
}

const setupClickHandlers = (componentFile) => {
        let re = /.+async(.+)\(.*\)\s{([^}]*)\}/g
	    let matchesFuncs = [];
	    let matches = [];
	    let match;

	    while ((match = re.exec(componentFile)) !== null) {
		    matchesFuncs.push(match[1]);
		    matches.push(match[2]);
	    }
        
	    matchesFuncs.map((matchesFunction, i) => {
	        if(matchesFunction.trim() != 'publicMembers' && matchesFunction.trim() != 'view'){
		        let stringArray = componentFile.indexOf('onclick="this.')
		        let stringArrayEnd = componentFile.indexOf(matchesFunction.trim() + '">')
		        let functionString;
                if(matchesFunction.trim() != 'view'){
                console.log(matchesFunction.trim())
        		     functionString = `(async (self) => {${matches[i]}})(\\'\\$\\{this.publicMembers().filter((el,i) => !RegExp.prototype.test.bind(\/\(\<\(\[\^\>\]\+\)\>\)\/i)(el) )\\}\\')"`
                } else {
		         functionString = `(async (self) => {console.log(self)${matches[i]}})()"`
                }
		        componentFile = componentFile.replace(componentFile.slice(stringArray+9, stringArrayEnd+matchesFunction.length), functionString)
	        }
	    })
	return componentFile
}

const setupDynamicsDecorators = (componentFile) => {
    const re = /.*@dynamics\("(.+)"\).*/g
    let matches = [];
    let match;

    while ((match = re.exec(componentFile)) !== null) {
	    matches.push(match[1]);
	    // console.log(match)
    }
    
    // console.log(matches)
    
    matches.forEach((dynamicMatch, i) => {
        componentFile = componentFile.replace('@dynamics("'+ dynamicMatch +'")', '')
        // console.log(componentFile)
        
        /// TODO: add onload and registration
	    componentFile = componentFile.replaceAll('{await db.get(\''+ dynamicMatch +'\')}', "\\$\\{await db.get('"+ dynamicMatch +"', onload, registration)\\}")
	    componentFile = componentFile.replaceAll('await db.get(\''+ dynamicMatch +'\')', "await db.get('"+ dynamicMatch +"', false, false)")
	
    })
    
    /// onload and registration
    componentFile = componentFile.replaceAll('async view()', 'async view (onload, registration)')
    componentFile = componentFile.replaceAll('async view ()', 'async view (onload, registration)')
    componentFile = componentFile.replaceAll('^.view()', 'async view (onload, registration)')
    componentFile = componentFile.replaceAll('^.view ()', 'async view (onload, registration)')
    // console.log(componentFile)
    
	return componentFile
}

(async () => {

    // directory path
    const file = './src/tmplts/Index.jsx'

    let indexContents = await getFileContents(file)
    const anchorContents = await getFileContents('./anchor.js')
    
    indexContents = "#" + " " + indexContents
    
    // dynamic anchoring
    const matchPackages = /(?<declaration>const|let) (?<component>.+) = require\('(?<package>.+)'\)/g
    
    let composedComponents = {}
    
    while ((packagesMatched = matchPackages.exec(indexContents)) !== null) {
        composedComponents[packagesMatched.groups.component] = {
            rawPackage: packagesMatched.groups.package,
            c: [],
            components: {}
        }
    }
    
    
    // build compilation tree
    let writtenFile = anchorContents.replace('#', indexContents.toString()).replace('module.exports = Index', '').replace('<>','\\`').replace('</>','\\`')
    
    writtenFile = await setupDynamicsDecorators(writtenFile)
    // TODO: writtenFile = await setupClickHandlers(writtenFile)

    var varsString = ''
    
    for(let k in composedComponents){
        let requiredLoading = await getFileContents('./src/tmplts/' + composedComponents[k].rawPackage.replace('./', ''))
        requiredLoading = "#" + " " + requiredLoading
        const dynamicsLoading = await setupClickHandlers(requiredLoading)
        const reactiveLoadedFile = await setupDynamicsDecorators(dynamicsLoading)
        
        writtenFile = writtenFile.replace('#', reactiveLoadedFile.toString()).replace('module.exports = ' + k, '').replace('<>','\\`').replace('</>','\\`')
        writtenFile = writtenFile.replace(`const ${k} = require('${composedComponents[k].rawPackage}')`,'' )
        
        const re = /\<(?<component>[A-Z]+.+)\b(\s.+={.+})\/\>?/gm
        
        const matches1 = writtenFile.matchAll(re);
        for (const match of matches1) {
          if(!composedComponents[match.groups.component].c.includes(match[0])){
              composedComponents[match.groups.component].c.push(match[0])

          }
        }


        const membersRegex = /((?<key>\S+)={(.+?)})/g
        let keys = []
        Object.keys(composedComponents).map((k) => {
            for(const c of composedComponents[k].c){
                const matches2 = c.trim().matchAll(membersRegex);
                for (const match of matches2) {
                    if(match[2] == 'key') keys.push(match[3])
                }
            }
        })
        
        let i =0
        
        let count = 0
        
        keys.map((key) => {

            Object.keys(composedComponents).map((k) => {
                let i = 0;
                const arguments = []
                for(const c of composedComponents[k].c) {
                    const matches2 = c.trim().matchAll(membersRegex);
                    for (const match of matches2) {
                        arguments.push([match[2],match[3]])
                    }
                }
                
                let keyIncr = false
                let index = 0
                for(let i = 0; i < arguments.length; i++) {
                    if(arguments[i][0] == 'key') {
                        index = arguments[i][1]
                        if(keyIncr) keyIncr = false
                        else keyIncr = true
                        
                    }
                    
                    if(keyIncr == false && key == index){
                        keyIncr = true
                    }
                    if(keyIncr && key == index){
                        if(composedComponents[k].components[key]) composedComponents[k].components[key].push(arguments[i])
                        else composedComponents[k].components[key] = []
                    }
                }
            })
        })

        // await setupClickHandlers()
    }
    
    let index = 0;
    Object.entries(composedComponents).map(([k,v]) => {
        Object.entries(v.components).map(([keys, members]) => {
                const args = members.map((args) => args[1])
                varsString += `let ${k.toLowerCase()}${index++} = await (new ${k}(${args.toString()}));\n`
        })
    })

    const str = writtenFile;
    const str1 = varsString;
    const idx = writtenFile.indexOf('let index = new Index();') + 'let index = new Index();'.length;

    const s1 = str.slice(0, idx);
    const s2 = str.slice(idx);

    writtenFile = `${s1}\n\t\t${str1}${s2}`;
    let j=0
    
    const dispatchesForDynamics = []
	const componentRegistrations = []
	const clickHandlers = []
	const globalsComponents = []
	
    for(let c in composedComponents){
        for(let k of composedComponents[c].c){
            // indexed components
            const string = writtenFile 
            const stringToAdd = `main = main.replaceAll("${k}", await ${c.toLowerCase()+j}.view(true, true))`;
            // WHOKNOWS: const stringToAdd = `main = main.replaceAll("${k}", await ${c.toLowerCase()+j}.view((await ${c.toLowerCase()+j}.publicMembers())[0]))`;

            const index = writtenFile.indexOf('let main = contents;') + 'let main = contents;'.length;
            const s_1 = string.slice(0, index);
            const s_2 = string.slice(index);
            writtenFile = `${s_1}\n\t\t${stringToAdd}${s_2}`;
            
            
            // vfaas code creation
            clickHandlers.push(`
                ${c.toLowerCase()+j}.addEventListener('dynamics', async (e) => {
			    const secondContents = await ${c.toLowerCase()+j}.view(false, nl.registration)

			    const main = document.getElementById('anchor').replaceAll('${k}', secondContents)
			    element.setHTMLUnsafe(main)
		    });
            `)
            globalsComponents.push("let " + c.toLowerCase()+j+";")
            dispatchesForDynamics.push(c.toLowerCase()+j+`.dispatchEvent(new Event('dynamics'));`)
            componentRegistrations.push(c.toLowerCase()+j+++`.registration = true;`)
        }
    }
        
    
	
    // vfaas code creation
    const vfaasCode = `
	const vf = new VFAASNet({protocol: 'ws', host: '127.0.0.1', port: 8081})

	db = {
		get: async (key, onload, registration) => {

			const promise = (onload) => {
				return new Promise((res, rej) => {
					let update = (datum) => {
					    // TODO: dispatch per component
					    ${dispatchesForDynamics.toString().replace(',','')}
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
								${componentRegistrations.toString().replace(',','')}
								${dispatchesForDynamics.toString().replace(',','')}
							}, 10)
							if('v' in datum.msg){
								res(datum.msg.v[key])

							} else {
									res(datum.msg.v[key])
							}
						}
						
						const onloadUpdate = (datum) => { 
				 			${componentRegistrations.toString().replace(',','')}
							${dispatchesForDynamics.toString().replace(',','')}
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
	`
	const stringifyArray = (total, increment) => total + increment
	
	writtenFile = writtenFile.replace('&)', clickHandlers.reduce(stringifyArray,'')) // onlick handlers
	writtenFile = writtenFile.replace('// %!', globalsComponents.reduce(stringifyArray,''))
	writtenFile = writtenFile.replace('^&', vfaasCode.toString())

	// click handlers
    // read dynamics, for all files
    
    // TODO: add onchange handlers
    // let rey = /(.+)\(.+\)\s{([^}]*)\}/g
	// let matchesFuncsHandlers = [];
	// let matchesHandlers = [];
	
	// while ((match = rey.exec(nlContents)) !== null) {
	// 	matchesFuncsHandlers.push(match[1]);
	// 	matchesHandlers.push(match[2]);
	// }
	
	// matchesFuncsHandlers.map((matchesFunc, i) => {
	// 	const reg = /onchange="(.+)"/
	// 	const reg1 = /onchange=".+\((.+)\)"/
	// 	const thisValChange = nlContents.match(reg)
	// 	const thisValChangeValue = nlContents.match(reg1)
	// 	const functionString = `(async (val, self) => {email = val;db.put('name', email);${matchesHandlers[i]}})(${thisValChangeValue[1]}, indexPage)`
	// 	nlContents = nlContents.replace(thisValChange[1], functionString)
	// })
	
    // clean up sign anchors
    writtenFile = writtenFile.replace('#', '')
    
    // write to index
    await writeFile('./index.js', writtenFile)

})()
