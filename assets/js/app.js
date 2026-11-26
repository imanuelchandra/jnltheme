/**
 * @Author: Waris Agung Widodo <user>
 * @Date:   2018-01-21T12:15:49+07:00
 * @Email:  ido.alit@gmail.com
 * @Filename: app.js
 * @Last modified by:   user
 * @Last modified time: 2018-01-23T18:22:24+07:00
 */

'use strict';


const { createApp, ref, onMounted, onUnmounted, computed, defineCustomElement, defineProps, h  } = Vue;

const scrolledHeader = ref(false);

const appSearchWrapper = createApp({
            data() {
                return {
                    show: false,
                    isFocus: false,
                    searchBy: 'keywords',
                    keywords: '',
                    tmpObj: {}
                }
            },
            methods: {
                searchOnFocus: function (e) {
                    this.show = true;
                    this.isFocus = true;
                    const urlParams = new URLSearchParams(window.location.search);
                    const search = urlParams.get('search');
                    const page = urlParams.get('p');
                    if (!search && !page) window.scrollTo(0, 250)
                },
                searchOnBlur: function (e) {
                    this.isFocus = false
                },
                hideSearch: function () {
                    if (!this.isFocus) {
                        this.show = false;
                        this.searchBy = 'keywords'
                    }
                },
                searchOnClick: function (searchBy) {
                    this.searchBy = searchBy
                    this.searchSubmit()
                },
                searchSubmit: function () {
                    if (this.keywords !== '') this.saveKeyword()
                    window.location.href = `index.php?${this.searchBy}=${this.keywords}&search=search`;
                },
                saveKeyword: function () {
                    let rawKeywords = localStorage.getItem('keywords')
                    let keywords = {};
                    if (rawKeywords) {
                        try {
                            keywords = JSON.parse(rawKeywords)
                        } catch (e) {
                            console.error(e.message)
                        }
                    }
                    if (keywords.hasOwnProperty(this.keywords)) {
                        keywords[this.keywords] = {
                            count: keywords[this.keywords].count + 1,
                            searchBy: this.searchBy,
                            time: Date.now()
                        }
                    } else {
                        keywords[this.keywords] = {
                            count: 1,
                            searchBy: this.searchBy,
                            time: Date.now()
                        }
                    }
                    let strKeyword = JSON.stringify(keywords)
                    localStorage.setItem('keywords', strKeyword)
                }
            },
            setup() {
                const lastKeywords = computed(() => {
                    let raw = localStorage.getItem('keywords')
                    if (raw) {
                            try {
                                let keywords = JSON.parse(raw), arr = []
                                for (let key in keywords) {
                                    if (keywords.hasOwnProperty(key)) {
                                        arr.push(keywords[key].time)
                                        keywords[key].text = key
                                        this.tmpObj[keywords[key].time] = keywords[key]
                                    }
                                }
                                arr.sort()
                                arr.reverse()
                                return arr.slice(0, 5)
                            } catch (e) {
                                console.error(e.message)
                                return []
                            }
                        }
                        return []
                });

                return { 
                  lastKeywords
                };
            }
        });

appSearchWrapper.directive('click-outside', {
    priority: 700,
    bind: function (el, binding, vnode) {
        window.event = function (event) {
            if (!(el === event.target || el.contains(event.target))) {
                vnode.context[binding.expression](event);
            }
        };
        document.body.addEventListener('click', window.event)
    },
    unbind: function (el) {
        document.body.removeEventListener('click', window.event)
    },
});

// appSearchWrapper.component('slims-subject', {
//     props: {
//         topic: {
//             type: String,
//             default: ''
//         }
//     },
//     render: function(createElement) {
//         return createElement('a', {
//             domProps: {
//                 innerHTML: this.topic
//             },
//             attrs: {
//                 href: `index.php?subject="${encodeURIComponent(this.topic).replace(/%20/g, "+")}"&search=search`,
//                 class: 'btn btn-outline-secondary btn-rounded btn-sm mr-2 mb-2'
//             }
//         })
//     }
// });

// appSearchWrapper.component('slims-member', {
//     props: {
//         image: {
//             type: String,
//             default: ''
//         },
//         memberName: {
//             type: String,
//             default: ''
//         },
//         memberType: {
//             type: String,
//             default: ''
//         },
//         totalLoan: {
//             type: String,
//             default: '0'
//         },
//         totalBiblio: {
//             type: String,
//             default: '0'
//         }
//     },
//     render: function (createElement) {
//         return createElement('div', {
//             attrs: {
//                 class: 'w-full md:w-1/3 px-3 mb-2'
//             }
//         }, [
//             createElement('div', {
//                 attrs: {
//                     class: 'card hover:shadow-md'
//                 }
//             }, [
//                 createElement('div', {
//                     attrs: {
//                         class: 'card-body'
//                     }
//                 }, [
//                     createElement('div', {
//                         attrs: {
//                             class: 'card-image-rounded mx-auto'
//                         }
//                     }, [
//                         createElement('img', {
//                             attrs: {
//                                 class: 'img-fluid h-auto',
//                                 src: this.image,
//                                 loading: 'lazy'
//                             }
//                         })
//                     ]),
//                     createElement('h5', {
//                         attrs: {
//                             class: 'card-title text-center mt-3'
//                         }
//                     }, [
//                         createElement('span', this.memberName),
//                         createElement('br'),
//                         createElement('small', {
//                             attrs: {
//                                 class: 'text-grey-darker'
//                             },
//                             domProps: {
//                                 innerHTML: this.memberType
//                             }
//                         })
//                     ]),
//                     createElement('p', {
//                         attrs: {
//                             class: 'card-text text-center'
//                         }
//                     }, [
//                         createElement('b', this.totalLoan),
//                         createElement('span', {
//                             attrs: {
//                                 class: 'text-grey-darker ml-1'
//                             },
//                             domProps: {
//                                 innerHTML: 'Loans'
//                             }
//                         }),
//                         createElement('span', {
//                             attrs: {
//                                 class: 'inline-block h-4 mx-3 relative bg-grey align-middle',
//                                 style: 'width: 1px'
//                             }
//                         }),
//                         createElement('b', this.totalBiblio),
//                         createElement('span', {
//                             attrs: {
//                                 class: 'text-grey-darker ml-1'
//                             },
//                             domProps: {
//                                 innerHTML: 'Title'
//                             }
//                         }),
//                     ])
//                 ])
//             ])
//         ]);
//     }
// });


appSearchWrapper.mount("#search-wraper");

//if (document.getElementById('headerWrapper')) {
const slimsHeaderNav = createApp({
        data() {
                return {
                   isNavOpen: false,
                   scrolledHeader: false
                }
        },
        mounted() {
            window.addEventListener("scroll", this.onScroll);
        },
        beforeDestroy() {
            window.removeEventListener("scroll", this.onScroll);
        },
        methods: {
            onScroll(e) {
            this.scrolledHeader = e.target.documentElement.scrollTop > 20;
            // console.log({ top: this.scrolledHeader });
            }
        }
});

slimsHeaderNav.mount('#header-nav');
//}

//if (document.getElementById('slims-home')) {

// const SlimsBook = {
//   props: {
//         biblioId: {
//             type: String,
//             default: ''
//         },
//         title: {
//             type: String,
//             default: ''
//         },
//         image: {
//             type: String,
//             default: ''
//         }
//     },
//     render: function (createElement) {
//         return h('div', {
//                 class: 'w-48 pr-4 pb-4'
//             }
//         , [
//             h('a',  {
//                     href: `index.php?p=show_detail&id=${this.biblioId}`,
//                     class: 'card border-0 hover:shadow cursor-pointer text-decoration-none h-full'
//                 },
//              [
//                 h('div',  {
//                         class: 'card-body'
//                     }
//                  [
//                     h('div', {
//                             class: 'card-image fit-height'
//                         }
//                      [
//                         h('img',  {
//                                 src: this.image,
//                                 class: 'img-fluid',
//                                 loading: 'lazy'
//                             }
//                         )
//                     ]),
//                     h('div',  {
//                             class: 'card-text mt-2 text-grey-darker',
//                             innerHTML: this.title
//                         }
//                     )
//                 ])
//             ])
//         ])
//     }
// };


const SlimsGroupMember = {
  props: {
        url: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            members: [],
            loading: false
        }
    },
    mounted() {
        this.getData()
    },
    methods: {
        getData() {
            this.loading = true
            fetch(this.url)
                .then(res => res.json())
                .then(res => {
                    this.members = res
                })
                .finally(() => {
                    this.loading = false
                })
        }
    },
    render: function (createElement) {
        if (this.loading && this.members.length < 1) {
            return h('div', {
                attrs: {
                    class: 'spinner-border text-primary'
                }
            }, [
                h('span', {
                    attrs: {
                        class: 'sr-only',
                        role: 'status'
                    },
                    domProps: {
                        innerHTML: 'Loading...'
                    }
                })
            ])
        } else {
            return h('div', {
                attrs: {
                    class: 'flex flex-wrap'
                }
            }, this.members.map(function (member) {
                return h('slims-member', {
                    attrs: {
                        memberName: member.name,
                        memberType: member.type,
                        image: member.image,
                        totalLoan: member.total,
                        totalBiblio: member.total_title
                    }
                })
            }))
        }
    }
};

const SlimsSubject = defineCustomElement({
  props: {
        topic: {
            type: String,
            default: ''
        }
  },
  template: `<a class="btn btn-outline-secondary btn-rounded btn-sm mr-2 mb-2" href="index.php?subject=${encodeURIComponent(this.topic).replace(/%20/g, "+")}&search=search">{{ this.topic }}</a>`,
  styles: [`@import '../slimsjnl/template/jnltheme/assets/css/bootstrap.min.css'; `]
});


const SlimsGroupSubject = {
    props: {
        url: {
            type: String,
            default: ''
        }
    },
   setup(props) {

        const subjects= ref([]);
        const loading= ref(false);

        const getData = () => {
             loading.value = true
             fetch(props.url)
                .then(res => res.json())
                .then(res => {
                    subjects.value = res
                })
                .finally(() => {
                    loading.value = false
                })  
        };

        onMounted(() => {
            getData();   
        });

         return () => {
             if (loading.value && subjects.value.length < 1) {
                        return h('div',{
                                class: 'spinner-border text-primary'
                            }
                        , [
                            h('span', {
                                    class: 'sr-only',
                                    role: 'status',
                                    innerHTML: 'Loading...'
                                }
                            )
                        ])
                } else {
                        return h('div', {
                                class: 'flex flex-wrap'
                            }
                        , subjects.value.map(function (topic) {
                            return h('slims-subject', {
                                    topic
                                }
                            )
                        }))
                }
        };
   }
};


// Vue.component('slims-book', {
//     props: {
//         biblioId: {
//             type: String,
//             default: ''
//         },
//         title: {
//             type: String,
//             default: ''
//         },
//         image: {
//             type: String,
//             default: ''
//         }
//     },
//     render: function (createElement) {
//         return createElement('div', {
//             attrs: {
//                 class: 'w-48 pr-4 pb-4'
//             }
//         }, [
//             createElement('a', {
//                 attrs: {
//                     href: `index.php?p=show_detail&id=${this.biblioId}`,
//                     class: 'card border-0 hover:shadow cursor-pointer text-decoration-none h-full'
//                 },
//             }, [
//                 createElement('div', {
//                     attrs: {
//                         class: 'card-body'
//                     }
//                 }, [
//                     createElement('div', {
//                         attrs: {
//                             class: 'card-image fit-height'
//                         }
//                     }, [
//                         createElement('img', {
//                             attrs: {
//                                 src: this.image,
//                                 class: 'img-fluid',
//                                 loading: 'lazy'
//                             }
//                         })
//                     ]),
//                     createElement('div', {
//                         attrs: {
//                             class: 'card-text mt-2 text-grey-darker'
//                         },
//                         domProps: {
//                             innerHTML: this.title
//                         }
//                     })
//                 ])
//             ])
//         ])
//     }
// });

// const propsBook = defineProps({
//   biblioId: {
//     type: String,
//     default: ''
//   },
//   title: {
//     type: String,
//     default: ''
//   },
//   image: {
//     type: String,
//     default: ''
//   }
// })

const SlimsCollection = {
  props: {
        url: {
            type: String,
            default: ''
        }
    },
    setup(props) {

        const biblios= ref([]);
        const loading= ref(false);

        const getData = () => {
            loading.value = true
            fetch(props.url)
                .then(res => res.json())
                .then(res => {
                    
                    biblios.value = res
                    console.log("result", biblios.value);
                })
                .finally(() => {
                    loading.value = false
                })
        };

        const getVal = ({...obj},key) => {
            return obj[key];
        };

        onMounted(() => {
            getData();   
        });

         return () => {
                if (loading.value && biblios.value.length < 1) {
                    return h('div',  {
                            class: 'spinner-border text-primary'
                        }
                    , [
                        h('span',  {
                                class: 'sr-only',
                                role: 'status',
                                innerHTML: 'Loading...'
                            }
                        )
                    ])
                } else {
                    return h('div',  {
                            class: 'flex flex-wrap mt-4 collection'
                        }
                    ,  biblios.value.map(function (item) {
                                    return h('slims-book',{
                                            biblioId: 'index.php?p=show_detail&id=' + getVal(item, 'biblio_id'),
                                            image: getVal(item, 'image'),
                                            title: getVal(item, 'title'),
                                        }
                                    )
                        })
                    )
                }
        };
   }

};

const SlimsBook = defineCustomElement({
   props: {
    biblioId: {
        type: String,
        default: ''
    },
    title: {
        type: String,
        default: ''
    },
    image: {
        type: String,
        default: ''
    }
   },
  template: `<div class="w-48 pr-4 pb-4"><a class="card border-0 hover:shadow cursor-pointer text-decoration-none h-full" 
             :href="biblioId">
            <div class="card-body">
                <div class="card-image fit-height">
                    <img :src="image" class="img-fluid" loading="lazy">
                </div>
                <div class="card-text mt-2 text-grey-darker">
                   {{title}}
                </div>
            </div></a></div>`,
  styles: [`@import '../template/jnltheme/assets/css/bootstrap.min.css'; @import '../template/jnltheme/assets/css/tailwind.min.css'; @import '../template/jnltheme/assets/css/style.css';`]
});

const slimsHome = createApp({});

// slimsHome.component('slims-subject', {
//     props: {
//         topic: {
//             type: String,
//             default: ''
//         }
//     },
//     setup(props) {

//          return () => {
//              h('a', {
//                 domProps: {
//                     innerHTML: props.topic
//                 },
//                 attrs: {
//                     href: `index.php?subject="${encodeURIComponent(props.topic).replace(/%20/g, "+")}"&search=search`,
//                     class: 'btn btn-outline-secondary btn-rounded btn-sm mr-2 mb-2'
//                 }
//             })
//         };
//    }
// });

slimsHome.component('slims-group-subject', SlimsGroupSubject);
customElements.define('slims-subject', SlimsSubject);


slimsHome.component('slims-collection', SlimsCollection);
customElements.define('slims-book', SlimsBook);

slimsHome.component('slims-group-member', SlimsGroupMember);
// slimsHome.component('slims-book', SlimsBook);

slimsHome.config.compilerOptions.isCustomElement = (tag) =>
        ["slims-subject", "slims-book"].includes(tag);
slimsHome.mount('#slims-home');
//}