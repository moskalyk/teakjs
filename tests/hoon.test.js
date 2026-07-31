const fs  = require('fs')

const CompilerProducer = require('../src/assets/HoonCompilerProducer')
const cp = new CompilerProducer()

const auraChecker = (aura) => {
    if(aura == '@ud') return 'number'
    if(aura == '@t') return 'string'
    if(aura == '@ta') return 'string'
    if(aura == '(list @t)') return 'object'
}

let isValid = true
const typeChecker = (hoonCore, el) => {
    let isRunArray = false
    Object.entries(hoonCore).forEach(hc => {
        if(Object.keys(hc[1])[0] == 'list' && Array.isArray(el[hc[0]])){
            el[hc[0]].forEach(e => {
                const obj = {}
                obj[Object.values(hc[1])[0]] = e
                typeChecker(hoonCore, obj, isValid)
                isRunArray = true
            })
        } 

    })

    if(!isRunArray){
        Object.values(el).forEach(e => {
                // check for inner @t elements : non-abstract of 'steps'
                if(Array.isArray(e)){
                    e.forEach(q => {
                        if(hoonCore[Object.keys(el)[1]]){ // TODO: need to clean up

                            hoonCore[Object.keys(el)[1]]&& Object.entries(hoonCore[Object.keys(el)[1]]).forEach((p) => {
                                if(hoonCore[p[1]] && hoonCore[hoonCore[p[1]]]){
                                    Object.entries(q).forEach(o => {
                                        if(typeof o[1] != auraChecker(hoonCore[Object.keys(el)[1]][o[0]])){
                                            isValid = false
                                            
                                            if(hoonCore[hoonCore[p[1]]].includes('%'+o[1])){
                                                isValid = true
                                            } 
                                        } else {
                                        }
                                        if(!isValid)throw new Error('inValid')

                                    })
                                }
                            })
                            
                        } else {
                            if(typeof q != auraChecker(Object.keys(el)[1])){
                                isValid = false
                                throw new Error('inValid')
                            }
                        }

                    })
                } else if(e != 'type'){
                    // console.log(e.category)
                e&&Object.entries(e).forEach(([k,v]) => {
                    const kvalue = hoonCore[Object.keys(el)[0]][k]
                    if(kvalue != 'object' && !kvalue.list){
                        if(typeof v != auraChecker(kvalue)){
                            throw new Error('invalid')
                        }
                    } else if(kvalue && typeof v == 'object'){
                        if(v[k] == auraChecker(kvalue)){ // check for non-abstract: recipe & nutritionFacts
                            if(kvalue.list) {
                                let obj = {}
                                obj[k] = v
                                obj[kvalue.list] = 'type'
                                typeChecker(hoonCore, obj, isValid)
                            } else {
                            let obj = {}
                                obj[kvalue] = v
                                typeChecker(hoonCore, obj, isValid)
                            }
                        } else if(v){
                            if(typeof v == auraChecker(kvalue)){
                                isValid = true
                            } else {
                                isValid = false

                                throw new Error('inValid')
                            }
                        }
                    }
                })
            }
        })
    }

    return isValid
}

// TODO:
;(async () => {
    // READ HOON FILES FROM GEN
    const funcFile = '../gen/recipes.hoon'
    const hoon = await fs.readFileSync(__dirname + funcFile, 'utf8')
    console.log(hoon)
    // PASS TO COMPILER
    const recipesAsHoonJSON = cp.compiler(/*STATES*/hoon, 0)
    
    // RETURN JSON
    console.log('Recipe Schema')
    /*
        {
          recipes: { list: 'recipe' },
          unit: [
            '%g',   '%cup',
            '%ml',  '%mg',
            '%q',   '%tbsp',
            '%tsp', '%oz',
            '%lb'
          ],
          measurement: 'unit',
          recipe: {
            steps: { list: '@t' },
            nutritionFacts: 'nutritionFact',
            ingredients: { list: 'ingredient' },
            description: '@ta',
            slug: '@ta',
            title: '@ta',
            category: '@ta'
          },
          ingredient: { measurement: 'measurement', title: '@t', quantity: '@ud' }
        }
    */
    console.log(recipesAsHoonJSON)
    
    // read recipes
    const funcFileRecipes = './data/recipes.json'
    const recipesParsed = JSON.parse(await fs.readFileSync(__dirname + funcFileRecipes, 'utf8'))
    
    typeChecker(recipesAsHoonJSON, {recipes: recipesParsed}, true)
    console.log(`isValid`, isValid)
})()






