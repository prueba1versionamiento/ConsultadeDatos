import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';
import { ChipModule } from 'primeng/chip';
import { DataViewModule } from 'primeng/dataview';
import { environment } from 'src/environments/environment';


export enum TipoActivoCorriente {
    LIQUIDEZ = "liquidez",
    INVENTARIO = "inventario",
    DEFAULT = "default"
}

export enum TipoPresentacion {
    MONEDA = "$",
    DIAS = "dias",
    PORCENTAJE = "%",
    VECES = "veces",
    ERRRO = "error"
}

@Component({
    selector: 'app-resumen-balance',
    templateUrl: '_resumenBalance.html',
    styles: [
        `
          .z-savings-account-border {
              border-bottom: 2px solid var(--primary-color);
              margin-bottom: 15px;
          }
        `
    ],
    imports: [SharedModule, CardModule, ChipModule, DataViewModule]
})
export class ResumenBalanceComponent extends BaseComponent implements OnInit, AfterViewInit {


    // Diccionario de titulos que controla las operaciones aritmeticas, el orden de presentacion, los tipos para agrupar y los grupos totales
    diccionarioTitulos = {
        'VENTAS': { label: 'Ventas Negocio pirncipal', tipo: 'ningreso', orden: 1, operacion: (negocioprincipal) => negocioprincipal.ventas, grupoTotal: true, totalCabecera: false, esdatonegocios: true },
        'COSTOS': { label: 'Compras negocio pincipal', tipo: 'negreso', orden: 2, operacion: (negocioprincipal) => negocioprincipal.compras, grupoTotal: true, totalCabecera: false, esdatonegocios: true },
        'UTILIDAD_BRUTA': { label: 'Utilidad Bruta', tipo: 'ningreso', orden: 3, operacion: (valores) => valores['VENTAS'] - valores['COSTOS'], grupoTotal: false, totalCabecera: true, esdatonegocios: false },
        'GASTOS_OPERATIVOS': { label: 'Gastos Operativos de Negocio', tipo: 'ningreso', orden: 4, operacion: (negocioprincipal) => negocioprincipal.gastosgenerales, grupoTotal: true, totalCabecera: false, esdatonegocios: true },
        'UTILIDAD_NETA': { label: 'Utilidad Neta', tipo: 'ningreso', orden: 5, operacion: (valores) => valores['UTILIDAD_BRUTA'] - valores['GASTOS_OPERATIVOS'], grupoTotal: false, totalCabecera: true, esdatonegocios: false },
        'OTROS_INGRESOS': { label: 'Otros Ingresos', tipo: 'ningreso', orden: 6, operacion: null, grupoTotal: true, totalCabecera: false, esdatonegocios: false },
        'GASTOS_FAMILIARES': { label: 'Gastos Familiares', tipo: 'ningreso', orden: 7, operacion: null, grupoTotal: true, totalCabecera: false, esdatonegocios: false },
        'EXCEDENTE_FAMILIAR': { label: 'Excedente Familiar Mensual', tipo: 'ningreso', orden: 8, operacion: (valores) => valores['UTILIDAD_NETA'] + valores['OTROS_INGRESOS'] - valores['GASTOS_FAMILIARES'], grupoTotal: false, totalCabecera: true, esdatonegocios: false },
        'ACTIVO_CORRIENTE': { label: 'Activo Corriente', tipo: 'nactivo', orden: 9, operacion: null, grupoTotal: true, totalCabecera: false, esdatonegocios: false },
        'ACTIVO_FIJO_NETO': { label: 'Activo Fijo Neto', tipo: 'nactivo', orden: 10, operacion: null, grupoTotal: true, totalCabecera: false, esdatonegocios: false },
        'TOTAL_ACTIVO': { label: 'Total Activos', tipo: 'nactivo', orden: 11, operacion: (valores) => valores['ACTIVO_CORRIENTE'] + valores['ACTIVO_FIJO_NETO'], grupoTotal: false, totalCabecera: true, esdatonegocios: false },
        'PASIVO_CORRIENTE': { label: 'Pasivo Corriente', tipo: 'npasivo', orden: 12, operacion: null, grupoTotal: true, totalCabecera: false, esdatonegocios: false },
        'PASIVO_LARGO_PLAZO': { label: 'Pasivo Largo Plazo', tipo: 'npasivo', orden: 13, operacion: null, grupoTotal: true, totalCabecera: false, esdatonegocios: false },
        'TOTAL_PASIVO': { label: 'Total Pasivos', tipo: 'npasivo', orden: 14, operacion: (valores) => valores['PASIVO_CORRIENTE'] + valores['PASIVO_LARGO_PLAZO'], grupoTotal: false, totalCabecera: true, esdatonegocios: false },
        'TOTAL_PATRIMONIO_NEGOCIO': { label: 'Total Patrimonio del Negocio', tipo: 'npasivo', orden: 15, operacion: (valores) => valores['TOTAL_ACTIVO'] - valores['TOTAL_PASIVO'], grupoTotal: false, totalCabecera: true, esdatonegocios: false },
        // 'PATRIMONIO_PERSONAL': { label: 'Patrimonio Personal', tipo: 'npasivo', orden: 16, operacion: null, grupoTotal: true, totalCabecera: false },
        'TOTAL_PATRIMONIO': { label: 'Total Patrimonio', tipo: 'npasivo', orden: 17, operacion: (valores) => valores['TOTAL_PATRIMONIO_NEGOCIO'] + valores['PATRIMONIO_PERSONAL'], grupoTotal: false, totalCabecera: true, esdatonegocios: false }
    };

    lBalance: any[] = [];
    lResumen: any[] = [];
    lflujoideal: any[] = [];

    //Indicadores Clave para la presentacion de los datos como resultado final obtenido de el balance y el resumen
    diccionarioIndicadores = {
        'CAPITAL_TRABAJO': { label: 'Capital de Trabajo', operacion: (valores) => valores['ACTIVO_CORRIENTE'] - valores['PASIVO_CORRIENTE'], orden: 1, tipoPresentacion: TipoPresentacion.MONEDA },
        'ROTACION_CAPITAL_TRABAJO': {
            label: 'Rotación de Capital de Trabajo', operacion: (valores) => {
                let costos = valores['COSTOS'];
                return costos == 0 ? 0 : ((valores['ACTIVO_CORRIENTE'] - valores['PASIVO_CORRIENTE']) * 30) / costos;
            }, orden: 2, tipoPresentacion: TipoPresentacion.DIAS
        },
        'ROTACION_INVENTARIOS': {
            label: 'Rotación de Inventarios', operacion: (valores) => {
                let costos = valores['COSTOS'];
                return costos == 0 ? 0 : (valores['INVENTARIOS'] * 30) / costos;
            }, orden: 3, tipoPresentacion: TipoPresentacion.DIAS
        },
        'MARGEN_BRUTO': { label: 'Margen Bruto', operacion: (valores) => (1 - (valores['COSTOS'] / valores['VENTAS'])) * 100, orden: 4, tipoPresentacion: TipoPresentacion.PORCENTAJE },
        'INDICE_LIQUIDEZ': {
            label: 'Índice de Liquidez', operacion: (valores) => {
                let pasivo_corriente = valores['PASIVO_CORRIENTE'];
                return pasivo_corriente == 0 ? 0 : valores['LIQUIDEZ'] / pasivo_corriente;
            }, orden: 5, tipoPresentacion: TipoPresentacion.VECES
        },
        'INDICE_ENDUDAMIENTO': { label: 'Índice de Endeudamiento', operacion: (valores) => (valores['TOTAL_PASIVO'] / valores['TOTAL_ACTIVO']) * 100, orden: 6, tipoPresentacion: TipoPresentacion.PORCENTAJE }
    }

    lIndicadores: any[] = [];

    lresumennegocio: any[] = [];

    lcodigosLiquidez = [];
    lcodigosInventarios = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'RESUMENBALANCE', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    public selectRegistro(registro: any) {
    }

    // Inicia CONSULTA *********************
    consultar() {

        this.rqConsulta.mdatos.cpersona = this.mfiltros.pk_cpersona;
        this.rqConsulta.mdatos.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.rqConsulta.mdatos.csolicitud = this.mcampos.csolicitud;

        if (this.estaVacio(this.mcampos.csolicitud)) {
            this.rqConsulta.CODIGOCONSULTA = 'RESUMENBALANCE';
            super.consultar();
        } else {
            this.rqConsulta.CODIGOCONSULTA = 'RESUMENCARTERABALANCE';
            super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
        }

    }

    public crearDtoConsulta(): Consulta {
        return null;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }

        if (!this.estaVacio(resp.RESUMENNEGOCIOS)) {
            this.lresumennegocio = resp.RESUMENNEGOCIOS;
        }
        if (!this.estaVacio(resp.CODIGOACTIVOLIQUIDEZ)) {
            this.lcodigosLiquidez = resp.CODIGOACTIVOLIQUIDEZ.split(',');
        }
        if (!this.estaVacio(resp.CODIGOACTIVOINVENTARIO)) {
            this.lcodigosInventarios = resp.CODIGOACTIVOINVENTARIO.split(',');
        }

        this.construirListasResumaneYBalance();
        this.construirListasFlujoIdeal();
    }
    // Fin CONSULTA *********************

    getPorTipoIngresos(titulo): any[] {
        return this.lregistros.filter((item) => (item.ningreso != null && item.clegalingreso != null) && item.clegalingreso == titulo);
    }

    getPorTipoEgresos(titulo): any[] {
        return this.lregistros.filter((item) => (item.negreso != null && item.clegalegreso != null) && item.clegalegreso == titulo);
    }

    construirListasFlujoIdeal() {
        var [negocioprincipal] = this.lresumennegocio.filter((obj) => obj.negocioprincipal);
        if (this.estaVacio(negocioprincipal)) return;

        var negocio = negocioprincipal;
        var nego1 = { label: 'Venta', valor: negocio.ventas, totalCabecera: true };
        var nego2 = { label: 'Compras', valor: negocio.compras, totalCabecera: true };
        var nego3 = { label: 'Utilidad Bruta', valor: negocio.ventas - negocio.compras, totalCabecera: true };
        var nego4 = { label: 'Gastos Generales', valor: negocio.gastosgenerales, totalCabecera: true };
        var nego5 = { label: 'Utilidad Neta ' + negocio.nombrenegocio, valor: negocio.ventas - negocio.compras - negocio.gastosgenerales, totalCabecera: true };

        var listaTotales = [nego1, nego2, nego3, nego4, nego5];

        var lnegocios = this.lresumennegocio.filter((obj) => !obj.negocioprincipal)
            .map((neg) => {
                return {
                    label: `Utilidad Neta ${neg.nombrenegocio}`,
                    valor: neg.ventas - neg.compras - neg.gastosgenerales,
                    totalCabecera: true
                };
            });

        var utilidadneta = this.lresumennegocio.map((obj) => obj.ventas - obj.compras - obj.gastosgenerales).reduce((a, b) => a + b);
        var utilidadGeneral = { label: 'Utilidad General', valor: utilidadneta, totalCabecera: true };

        var [otroingreso] = this.lResumen.filter(item => item.id === 'OTROS_INGRESOS');

        var totalingresos = { label: 'Total Ingresos', valor: utilidadneta + otroingreso.valor, totalCabecera: true };

        var [gastosfamiliares] = this.lResumen.filter(item => item.id === 'GASTOS_FAMILIARES');

        var ingresosNetos = { label: 'Ingresos Netos', valor: totalingresos.valor - gastosfamiliares.valor, totalCabecera: true };

        listaTotales = [...listaTotales, ...lnegocios, utilidadGeneral, otroingreso, totalingresos, gastosfamiliares, ingresosNetos];

        this.lflujoideal = listaTotales;
    }


    construirListasResumaneYBalance() {
        const resultado = this.procesarAgruparDatosBalance();
        const resultadoSumarizado = this.procesarSumarizarDatosBalance(resultado);
        const operacionAritmeticas = this.procesarOperacionesAritmeticas(resultadoSumarizado);
        this.lIndicadores = this.procesarIndicadoresClave(operacionAritmeticas);
        this.lBalance = operacionAritmeticas.filter(item => item.tipo === 'nactivo' || item.tipo === 'npasivo');
        this.lBalance.sort((a, b) => a.orden - b.orden);

        this.lResumen = operacionAritmeticas.filter(item => item.tipo === 'ningreso' || item.tipo === 'negreso');
        this.lResumen.sort((a, b) => a.orden - b.orden);
    }

    private getNombre(item: any) {
        let clegal = null;
        let tipo = null;
        let nombre: String = '';
        let tipoActivoCorriente: TipoActivoCorriente = TipoActivoCorriente.DEFAULT;

        if (item.nactivo && item.clegalactivo) {
            nombre = item.nactivo;
            clegal = item.clegalactivo;
            tipo = 'nactivo';

            if (this.lcodigosLiquidez.includes(item.activocdetalle)) {
                tipoActivoCorriente = TipoActivoCorriente.LIQUIDEZ;
            } else if (this.lcodigosInventarios.includes(item.activocdetalle)) {
                tipoActivoCorriente = TipoActivoCorriente.INVENTARIO;
            }

        } else if (item.npasivo && item.clegalpasivo) {
            nombre = item.npasivo;
            clegal = item.clegalpasivo;
            tipo = 'npasivo';
        } else if (item.ningreso && item.clegalingreso) {
            nombre = item.ningreso;
            clegal = item.clegalingreso;
            tipo = 'ningreso';
        } else if (item.negreso && item.clegalegreso) {
            nombre = item.negreso;
            clegal = item.clegalegreso;
            tipo = 'negreso';
        }
        return { clegal, tipo, nombre, tipoActivoCorriente };
    }

    procesarAgruparDatosBalance(): any[] {
        const agrupados: any[] = [];

        const lnombres = new Set(this.lregistros.map(obj => this.getNombre(obj).nombre));
        lnombres.forEach(nombre => {
            const lsubgrupos: any[] = this.lregistros.filter(obj => this.getNombre(obj).nombre === nombre);
            const item = lsubgrupos[0];

            const { clegal, tipo, tipoActivoCorriente } = this.getNombre(item);

            if (clegal) {
                const grupo = agrupados.find(grupo => grupo.id === clegal);
                let valortotal = lsubgrupos.length == 1 ? item.monto : lsubgrupos.reduce((subAcc, subItem) => subAcc + subItem.monto, 0);
                const registro = {
                    label: item[tipo],
                    valor: valortotal,
                    tipoActivoCorriente: tipoActivoCorriente,
                    subgrupo: lsubgrupos.length <= 1 ? [] : lsubgrupos.map(sub => ({
                        label: sub.descripcion,
                        valor: sub.monto,
                    }))
                };

                if (grupo) {
                    grupo.datos.push(registro);
                    grupo.valor += valortotal;
                } else {
                    agrupados.push({
                        id: clegal,
                        label: this.diccionarioTitulos[clegal]?.label || '',
                        valor: valortotal,
                        tipo: tipo,
                        datos: [registro],
                        orden: this.diccionarioTitulos[clegal]?.orden || Number.MAX_SAFE_INTEGER, // Asegura que los nuevos se añadan al final
                        totalCabecera: false
                    });
                }
            }
        });


        // Se agrega grupos vacíos basados en el diccionario
        for (const [id, info] of Object.entries(this.diccionarioTitulos)) {
            if (!agrupados.find(grupo => grupo.id === id)) {
                agrupados.push({
                    id: id,
                    label: info.label,
                    valor: 0,
                    tipo: info.tipo,
                    datos: [],
                    orden: info.orden,
                    totalCabecera: false
                });
            }
        }

        // Se ordena por el campo 'orden'
        agrupados.sort((a, b) => a.orden - b.orden);

        return agrupados;
    }


    procesarSumarizarDatosBalance(agrupados: any[]): any[] {
        agrupados.forEach(grupo => {
            const info = this.diccionarioTitulos[grupo.id];
            if (info && info.grupoTotal) {
                const valor = grupo.datos.reduce((acc, item) => acc + item.valor, 0);
                grupo.datos.push({
                    label: 'Total',
                    valor: valor,
                });
            }

        });

        return agrupados;
    }

    procesarOperacionesAritmeticas(agrupados: any[]): any[] {
        var [negocioprincipal] = this.lresumennegocio.filter((obj) => obj.negocioprincipal);
        if (this.estaVacio(negocioprincipal)) {
            negocioprincipal = {
                ventas: 0,
                compras: 0,
                gastosgenerales: 0,
                negocioprincipal: true
            };
        };

        // Se crea diccionario con los valores de la seccion valor de cada padre agrupado
        const valores = agrupados.reduce((acc, grupo) => {
            acc[grupo.id] = grupo.valor;
            return acc;
        }, {});

        // Se aniade las operaciones personalizadas
        agrupados.forEach(grupo => {
            const info = this.diccionarioTitulos[grupo.id];
            if (info && info.operacion) {
                let valorCalculado = 0;
                if (info.esdatonegocios) {
                    valorCalculado = info.operacion(negocioprincipal);
                } else {
                    valorCalculado = info.operacion(valores);
                }
                grupo.valor = valorCalculado;  // Actualizamos el valor del grupo si es necesario
                grupo.totalCabecera = info.totalCabecera;
                valores[grupo.id] = valorCalculado;
            }
        });

        return agrupados;
    }

    procesarIndicadoresClave(agrupados: any[]): any[] {
        if (this.estaVacio(agrupados)) return [];
        // Se crea diccionario con los valores de la seccion valor de cada padre agrupado, ya echa las operaciones aritmeticas
        const valores = agrupados.reduce((acc, grupo) => {
            acc[grupo.id] = grupo.valor;
            return acc;
        }, {});

        this.obtenerIndicadoresLiquidezInvetarios(agrupados, valores);

        const indicaresAgrupados: any[] = [];
        for (const [id, info] of Object.entries(this.diccionarioIndicadores)) {

            let valorCalculado = 0;
            let error = false;

            if (info.operacion !== null) {
                try {
                    valorCalculado = info.operacion(valores);

                    if (isNaN(valorCalculado) || !isFinite(valorCalculado)) {
                        error = true;
                    }
                } catch (e) {
                    error = true;
                }
            }
            indicaresAgrupados.push({
                id: id,
                label: info.label,
                valor: error ? 0 : valorCalculado,
                orden: info.orden,
                tipoPresentacion: error == true ? TipoPresentacion.ERRRO.valueOf() : info.tipoPresentacion.valueOf()
            });
        }
        return indicaresAgrupados.sort((a, b) => a.orden - b.orden);
    }

    //Se obtiene los valores del detalle del array que se necesitan para el indicador de liquidez y rotacion de inventarios
    obtenerIndicadoresLiquidezInvetarios(agrupados: any[], valores: any) {
        const activosCorrientes = agrupados.filter(item => item.tipo === 'nactivo' && item.id === 'ACTIVO_CORRIENTE');
        const [liquidez, rotacion] = this.procesarIndicaresLiquidezInvetarios(activosCorrientes);
        valores['LIQUIDEZ'] = liquidez;
        valores['INVENTARIOS'] = rotacion;
    }

    //Se obtiene los valores del detalle del array que se necesitan para el indicador de liquidez
    procesarIndicaresLiquidezInvetarios(agrupados: any[]) {
        const [liquidez, rotacion] = agrupados.reduce((acc, grupo) => {

            const sumaActivos = grupo.datos.reduce((suma, item) => {
                if (item.tipoActivoCorriente === TipoActivoCorriente.LIQUIDEZ) {
                    return suma + item.valor;
                }
                return suma;
            }, 0);

            const sumaNoActivos = grupo.datos.reduce((suma, item) => {
                if (item.tipoActivoCorriente === TipoActivoCorriente.INVENTARIO) {
                    return suma + item.valor;
                }
                return suma;
            }, 0);

            acc[0] += sumaActivos;
            acc[1] += sumaNoActivos;

            return acc;
        }, [0, 0]);

        return [liquidez, rotacion];
    }
}
