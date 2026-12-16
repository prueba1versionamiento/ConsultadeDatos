import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

const MiPresetCustomizado = definePreset(Aura, {
    //Your customizations, see the following sections for examples
    semantic: {
        primary: {
            50: "#f9f3f3",
            100: "#e4c7c7",
            200: "#cf9b9b",
            300: "#ba6f6f",
            400: "#a54343",
            500: "#901717",
            600: "#7a1414",
            700: "#651010",
            800: "#4f0d0d",
            900: "#3a0909",
            950: "#240606"
        },
        colorScheme: {
            light: {
                surface: {
                    0: '#ffffff',
                    50: '#f9fafb',
                    100: '#f3f4f6',
                    200: '#e5e7eb',
                    300: '#d1d5db',
                    400: '#9ca3af',
                    500: '#6b7280',
                    600: '#4b5563',
                    700: '#374151',
                    800: '#1f2937',
                    900: '#111827',
                    950: '#030712'
                }
            },
            dark: {
                components: {
                    tag: {
                        success: {
                            background: "#4CAF50",
                            color: "#ffffff"
                        },
                        info: {
                            background: "#2196F3",
                            color: "#ffffff"
                        },
                        warn: {
                            background: "#FBC02D",
                            color: "#212121"
                        },
                        danger: {
                            background: "#EF9A9A",
                            color: "#212121"
                        }
                    }
                }
            }
        }
    },
    components: {
        button: {
            root: {
                iconOnlyWidth: "2.3rem",
                borderRadius: "3rem",
                paddingY: ".325rem",
            }
        },
        inputtext: {
            root: {
                paddingX: ".345rem",
                paddingY: ".175rem",
                disabledBackground: "{surface.100}",
                disabledColor: "{surface.500}"
            }
        },
        inputgroup: {
            addon: {
                padding: ".345rem .175rem"
            }
        },
        select: {
            root: {
                paddingX: ".345rem",
                paddingY: ".175rem",
                disabledBackground: "{surface.100}",
                disabledColor: "{surface.500}"
            },
            optionPadding: "0.35rem 1rem",
        },
        datatable: {
            headerPadding: "0.5rem 0.2rem",
            headerCellPadding: "0.5rem 0.2rem",
            body: {
                cell: {
                    root: {
                        padding: "0.2rem 0.2rem",
                    }
                }
            },
            footer: {
                cell: {
                    root: {
                        padding: "0.2rem 0.2rem",
                    }
                }
            }
        },
        multiselect: {
            root: {
                paddingX: ".345rem",
                paddingY: ".225rem",
                disabledColor: "{surface.500}"
            }
        },
        tabs: {
            activeBarHeight: "0px",
        },
        treetable: {
            body: {
                cell: {
                    root: {
                        padding: "0.2rem 0.2rem",
                    }
                }
            }
        },
        floatlabel: {
            activeFontSize: "0.95rem",
            over: {
                activeTop: "-1.1rem"
            }
        },
        dialog: {
            header: {
                padding: "0.5rem 1rem"
            }
        },
        card: {
            body: {
                padding: "1rem 1rem .5rem 1rem"
            }
        },
        togglebutton: {
            root: {
                padding: ".345rem .175rem",
            }
        },
        tag: {
            root: {
                fontSize: "0.75rem",
                fontWeight: "600",
                padding: "0.25rem 0.5rem",
                borderRadius: "0.5rem",
                gap: "0.25rem"
            },
            success: {
                background: "#4CAF50",
                color: "#ffffff"
            },
            info: {
                background: "#2196F3",
                color: "#ffffff"
            },
            warn: {
                background: "#FBC02D",
                color: "#212529"
            },
            danger: {
                background: "#D32F2F",
                color: "#ffffff"
            }
        },
        textarea: {
            root: {
                disabledBackground: "{surface.100}",
                disabledColor: "{surface.500}"
            }
        },
        checkbox: {
            root: {
                disabledBackground: "{primary.50}",
            },
            icon: {
                disabled: {
                    color: "{surface.950}"
                }
            },
            checked: {
                disabled: {
                    border: {
                        color: "{primary.950}"
                    }
                }
            }
        }
    }
});

export default MiPresetCustomizado;
