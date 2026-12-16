import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-contabilidad-tarjeta',
    templateUrl: 'contabilidadTarjeta.html',
    standalone: true,
    imports: [SharedModule]
})
export class ContabilidadTarjetaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    public todos = false;

    public lEstadoContabilidad: SelectItem[] = [{ label: '...', value: null }];

    public listacontabilidad = [];
    public listaArchivoNoContabilidad = [];
    public listaContabilidadDiariaDetalle: any[] = [];
    public registroSeleccionado: any = {};

    public totaldebitos: number;
    public totalcreditos: number;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'CUENTACONTABLE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';
        this.rqConsulta.consulta = {
            CUENTACONTABLE: {
                'lista': true,
                'query': 'Select t from EstadoRegistro t   '
            }
        };

        super.consultar();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.eajuste = false;
        this.registro.ecobran = false;
        this.registro.esegdes = false;

    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        let sql = "select DISTINCT  m.IDCARGAMOVIMIENTO,cm.nombre_archivo NOMBREARCHIVO ,";
        sql = sql + " SUM(m.MONTO) MONTO, ";
        sql = sql + " ((select sum(m3.MONTO) from MOVIMIENTOCONTABLEDIARIO m3 where  m3.CUENTACREDITO is NULL and m3.IDCARGAMOVIMIENTO = cm.id) - (SELECT SUM(m2.MONTO) FROM MOVIMIENTOCONTABLEDIARIO m2  where m2.CUENTADEBITO is null  and m2.IDCARGAMOVIMIENTO=cm.id)) as MONTOCUADRE, ";
        sql = sql + " e.CESTADOREGISTRO  IDESTADO, e.NOMBRE NOMBREESTADO";
        sql = sql + " ,cm.fecha_creacion FECHACARGA";
        sql = sql + " from MOVIMIENTOCONTABLEDIARIO m , CARGAR_MOVIMIENTO cm,ESTADOREGISTRO e  where cm.id = m.IDCARGAMOVIMIENTO";
        sql = sql + " and e.CESTADOREGISTRO = m.CESTADOREGISTROCONTABILIZACION  and  e.CESTADOREGISTRO = " + this.rqMantenimiento.subproceso;
        sql = sql + " and m.CUENTADEBITO is not null ";
        sql = sql + " GROUP by cm.id, m.IDCARGAMOVIMIENTO,cm.nombre_archivo ,e.NOMBRE ,e.CESTADOREGISTRO,cm.fecha_creacion";
        sql = sql + " order by m.IDCARGAMOVIMIENTO DESC ";
        this.rqConsulta.consulta['CONTABILIDADDIARIA'] = {

            'lista': true,
            'nativa': true,
            'query': sql

        }


    }

    public fijarFiltrosConsulta() {
        this.mfiltros.generoarchivoenvio = 1;
        this.mfiltrosesp.enviasucursal = 'is null or enviasucursal = 0';
        this.mfiltros.fcargaarchivotarjeta = this.fechaToInteger(this.mcampos.fcargaarchivotarjeta);
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        super.postQueryEntityBean(resp);
        if (resp.cod === 'OK') {
            if (typeof (resp.CUENTACONTABLE) != "undefined")
                this.fomatearestadoContabilidad(resp.CUENTACONTABLE);

            if (typeof (resp.CONTABILIDADDIARIA) != "undefined") {
                this.listacontabilidad = resp.CONTABILIDADDIARIA;
            }

            if (typeof (resp.CONTABILIDADDIARIADETALLE) != "undefined") {
                this.listaContabilidadDiariaDetalle = resp.CONTABILIDADDIARIADETALLE;
                if (this.listaContabilidadDiariaDetalle != null) {
                    this.sumaTotalDebitos();
                    this.sumaTotalCreditos();
                }
            }


        }

    }
    fomatearestadoContabilidad(lista) {
        let listaEstadoContabilidad = [{ label: '...', value: null }];
        if (this.lEstadoContabilidad.length <= 1) {
            lista.forEach(function (estadocontabilidad) {
                let jsonEstadoContabilidad = { label: estadocontabilidad.nombre, value: estadocontabilidad.cestadoregistro };
                listaEstadoContabilidad.push(jsonEstadoContabilidad);
            });
            this.lEstadoContabilidad = listaEstadoContabilidad;
        }
    }
    consultarProceso() {

        this.consultar();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.crearDtoMantenimiento();

        super.grabar();

    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.consultar();
    }

    seleccionarTodos() {
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.lregistros[i].recibeplastico = this.todos;
            }
        }
    }

    contabilizar(reg) {
        const listaArchivosNoContabilizado = [{ idcargamovimiento: reg.IDCARGAMOVIMIENTO }];

        if (listaArchivosNoContabilizado.length > 1) {
            //por carga masiva
            let parametros = {
                proceso: 2,
                subproceso: 3,
                listaArchivosNoContabilizado,
                ejecucionPorArchivo: false

            }
            this.rqMantenimiento.parametrosCfdBatch = parametros;
            this.mostrarDialogoGenerico = false;
            super.grabar();
        }
        else {
            //por archivo
            let parametros = {
                proceso: 2,
                subproceso: 3,
                listaArchivosNoContabilizado,
                ejecucionPorArchivo: true

            }
            this.rqMantenimiento.parametrosCfdBatch = parametros;
            this.mostrarDialogoGenerico = false;
            super.grabar();
        }

    }

    reprocesar(reg) {
        const listaArchivosNoContabilizado = [{ idcargamovimiento: reg.IDCARGAMOVIMIENTO }];

        if (listaArchivosNoContabilizado.length > 1) {
            //por carga masiva
            let parametros = {
                proceso: 2,
                subproceso: 4,
                listaArchivosNoContabilizado,
                ejecucionPorArchivo: false
                // idcargamovimiento: reg.IDCARGAMOVIMIENTO

            }
            this.rqMantenimiento.parametrosCfdBatch = parametros;
            this.mostrarDialogoGenerico = false;
            super.grabar();
        }
        else {
            //por archivo
            let parametros = {
                proceso: 2,
                subproceso: 4,
                listaArchivosNoContabilizado,
                ejecucionPorArchivo: true
                // idcargamovimiento: reg.IDCARGAMOVIMIENTO

            }
            this.rqMantenimiento.parametrosCfdBatch = parametros;
            this.mostrarDialogoGenerico = false;
            super.grabar();
        }
    }

    consultadetalles(reg) {
        this.registroSeleccionado = reg;
        this.listaContabilidadDiariaDetalle = [];
        // let sql = " SELECT mc.CUENTADEBITO as cuentadebito ";
        // sql = sql + "	   , mc.CUENTACREDITO as cuentacredito ";
        // sql = sql + "	   , mc.CUENTACREDITO as cuentacredito ";
        let sql = " SELECT * FROM ( ";
        sql = sql + " SELECT [CUENTADEBITO] , [CUENTACREDITO] ";
        sql = sql + "   , mc.DEBITO as debito ";
        sql = sql + "   , (SELECT t.NOMBRE FROM TCRCATALOGO t where t.CCATALOGO = mc.CCATALOGOPROCESO) as n_catalogo";
        sql = sql + "   ,CCATALOGOPROCESO as codcatalogo ";
        sql = sql + "   ,CCATALOGODETALLEPROCESO as codcatalogodetalle ";
        sql = sql + "   , (SELECT t.NOMBRE FROM TCRCATALOGODETALLE t where t.CCATALOGODETALLE = mc.CCATALOGODETALLEPROCESO) as n_catalogodetalle";
        sql = sql + "   ,mc.DESCRIPCION as descripcion ";
        sql = sql + "   ,mc.TRANSACCION as transaccion ";
        sql = sql + "   , mc.CODIGOCOMERCIO as codigocomercio ";
        sql = sql + "  ,mc.esNacional as esnacional ";
        sql = sql + "   , SUM(mc.MONTO) AS monto  ";
        sql = sql + "	FROM MOVIMIENTOCONTABLEDIARIO mc";
        sql = sql + " where mc.IDCARGAMOVIMIENTO = " + reg.IDCARGAMOVIMIENTO + " AND mc.CESTADOREGISTROCONTABILIZACION = " + this.rqMantenimiento.subproceso
        sql = sql + " GROUP BY mc.CUENTADEBITO , mc.CUENTACREDITO  ,mc.DEBITO ,   mc.CCATALOGOPROCESO , mc.CCATALOGODETALLEPROCESO , mc.DESCRIPCION , mc.TRANSACCION, mc.CODIGOCOMERCIO, mc.esNacional ";
        // sql = sql + " 	ORDER BY esNacional DESC";
        sql = sql + " ) as pvt ";
        sql = sql + "  UNPIVOT( ";
        sql = sql + " cuentavalue for cuentaname in ([CUENTACREDITO], [CUENTADEBITO]) ";
        sql = sql + " ) as unpvt ";
        sql = sql + " order by  esnacional desc ";
        this.rqConsulta.consulta['CONTABILIDADDIARIADETALLE'] = {

            'lista': true,
            'nativa': true,
            'query': sql

        }
        this.mostrarDialogoGenerico = true;
        this.consultar();
    }

    sumaTotalDebitos(): void {
        this.totaldebitos = 0;

        if (this.listaContabilidadDiariaDetalle) {
            for (let totaldebito of this.listaContabilidadDiariaDetalle) {
                if (totaldebito.cuentaname === 'CUENTADEBITO') {
                    this.totaldebitos = this.totaldebitos + totaldebito.monto;
                    this.totaldebitos = Number(this.totaldebitos.toFixed(2));
                }
            }
        }
    }
    sumaTotalCreditos(): void {
        this.totalcreditos = 0;
        if (this.listaContabilidadDiariaDetalle) {
            for (let totalcredito of this.listaContabilidadDiariaDetalle) {
                if (totalcredito.cuentaname === 'CUENTACREDITO') {
                    this.totalcreditos = this.totalcreditos + totalcredito.monto;
                    this.totalcreditos = Number(this.totalcreditos.toFixed(2));
                }
            }
        }
    }

    cuadraContabilidad() {
        if (this.totaldebitos === this.totalcreditos) {
            return false;
        }
        else {
            return true;
        }
    }


    noCuadraColorCredito() {
        return this.totaldebitos < this.totalcreditos ? 'red' : null;
    }

}
