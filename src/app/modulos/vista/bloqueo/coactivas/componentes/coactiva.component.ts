import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovConceptoBloqueoComponent } from '../../../lov/conceptobloqueo/componentes/lov.conceptoBloqueo.component';
import { LovOperacionCarteraComponent } from '../../../../cartera/lov/operacion/componentes/lov.operacionCartera.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';



@Component({
    selector: 'app-coactiva',
    templateUrl: 'coactiva.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class CoactivaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(LovConceptoBloqueoComponent, { static: false })
    private lovConcepto: LovConceptoBloqueoComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private lovOperacionCartera: LovOperacionCarteraComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    @ViewChild('procesados', { static: false })
    public procesados: JasperComponent;

    @ViewChild('fallidos', { static: false })
    public fallidos: JasperComponent;

    public total = 0;
    public exigeoperacioncartera = false;
    public levantamientoautomatico = false;
    public minDateValue = null;
    public maxDateValue = null;

    public mostrarReporte = false;

    listaCoactivas = [];

    listaError = [];
    listaExito = [];
    disabled = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        // this.consultar();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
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

    // Inicia CONSULTA *********************
    consultar() {
        if (this.mfiltros.finicio) {
            this.rqConsulta.CODIGOCONSULTA = 'JUICIOCOACTIVAS';
            this.rqConsulta.fecha = this.fechaToInteger(this.mfiltros.finicio);
            // this.crearDtoConsulta();
            super.consultar();
        } else {
            this.mostrarMensajeError("SELECCIONE UNA FECHA DE CARGA DE ARCHIVO DEL JUICIO COACTIVAS");
        }
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        var bean = this.entityBean;
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.listaCoactivas = [];
        this.listaError = [];
        this.listaExito = [];
        super.postQueryEntityBean(resp);
        if (resp.cod == "OK") {
            this.listaCoactivas = resp.listaJuiciosCoactivas;
            if (this.listaCoactivas.length > 0) {
                this.disabled = true;
            } else {
                this.mostrarMensajeWarn("NO EXISTE PERSONAS CON JUICIO COACTIVA A PROCESAR EN LA FECHA BUSCADA");
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        if (this.mfiltros.finicio) {
            if (this.listaCoactivas.length > 0) {
                this.rqMantenimiento.fecha = this.fechaToInteger(this.mfiltros.finicio);
                this.crearDtoMantenimiento();
                // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
                super.grabar({ multiplecommit: false });
            } else {
                this.mostrarMensajeError("NO EXISTE PERSONAS CON JUICIO COACTIVA A PROCESAR");
            }
        } else {
            this.mostrarMensajeError("SELECCIONE UNA FECHA DE CARGA DE ARCHIVO DEL JUICIO COACTIVAS");
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod === 'OK') {
            this.listaError = resp.listaError;
            this.listaExito = resp.listaExito;
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.npersona = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mostrarReporte = false;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.mostrarReporte = false;
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionCartera(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionCartera.mfiltros.cestatus = 'VIG';
        this.lovOperacionCartera.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionCartera.consultar();
        this.lovOperacionCartera.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.cmonedacartera = reg.registro.cmoneda;
        this.rqMantenimiento.coperacioncartera = reg.registro.coperacion;
    }

    /**Muestra lov de personas */
    mostrarLovConcepto(): void {
        this.lovConcepto.consultar();
        this.lovConcepto.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovConceptoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cconcepto = reg.registro.pk;
            this.mcampos.nconcepto = reg.registro.nombre;
            this.rqMantenimiento.cconcepto = reg.registro.pk;
            this.exigeoperacioncartera = false;
            this.registro.fvencimiento = null;
            if (reg.registro.exigeoperacioncartera !== undefined) {
                this.exigeoperacioncartera = reg.registro.exigeoperacioncartera;
            }
            if (reg.registro.levantamientoautomatico === true) {
                this.levantamientoautomatico = true;
            } else {
                this.levantamientoautomatico = false;
            }
            this.actualizaFechaInicioFinFrecuencia();
        }
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    public actualizaFechaInicioFinFrecuencia() {
        let finicio = this.integerToDate(Number(this.fechaactualinteger));
        this.minDateValue = finicio;

    }

    descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/solicitudbloqueofondos.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD_BLOQUEO_FONDOS';

        // Agregar parametros
        this.jasper.parametros.cpersona = this.mcampos.cpersona;
        this.jasper.parametros.coperacion = this.rqMantenimiento.coperacion;
        this.jasper.parametros.concepto = this.mcampos.nconcepto;

        this.jasper.generaReporteCore();
    }

    descargarReporteCoactivaProcesado(): void {
        this.encerarParametros();
        if (this.listaExito.length > 0) {
            this.procesados.nombreReporteJasper = '3/juicioscoactivasprocesadaserrores.jasper';
            this.procesados.nombreArchivo = 'JUICIOS_COACTIVAS_PROCESADAS';
            this.procesados.parametros.estadodetallepro = 'PRO';
            this.procesados.parametros.estadodetalleins = 'INS';
            this.procesados.parametros.estadojuicio = 'PROCESADAS';
        }

        // Agregar parametros
        this.procesados.parametros.fecha = this.fechaToInteger(this.mfiltros.finicio);
        this.procesados.generaReporteCore();
    }

    descargarReporteCoactivaErrores(): void {
        this.encerarParametros();
        if (this.listaError.length > 0) {
            this.fallidos.nombreReporteJasper = '3/juicioscoactivasprocesadaserrores.jasper';
            this.fallidos.nombreArchivo = 'JUICIOS_COACTIVAS_ERRORES';
            this.fallidos.parametros.estadodetallefal = 'FAL';
            this.fallidos.parametros.estadojuicio = 'ERRORES';
        }

        // Agregar parametros
        this.fallidos.parametros.fecha = this.fechaToInteger(this.mfiltros.finicio);
        this.fallidos.generaReporteCore();
    }

    encerarParametros() {
        this.procesados.parametros = {};
        this.fallidos.parametros = {};
    }

}
