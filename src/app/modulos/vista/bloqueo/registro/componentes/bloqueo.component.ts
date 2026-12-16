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
    selector: 'app-bloqueo',
    templateUrl: 'bloqueo.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, LovConceptoBloqueoComponent, LovOperacionCarteraComponent, JasperModule]
})
export class BloqueoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(LovConceptoBloqueoComponent, { static: false })
    private lovConcepto: LovConceptoBloqueoComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private lovOperacionCartera: LovOperacionCarteraComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public total = 0;
    public exigeoperacioncartera = false;
    public levantamientoautomatico = false;
    public minDateValue = null;
    public maxDateValue = null;

    public mostrarReporte = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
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
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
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
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.mcampos.cconcepto === undefined) {
            this.mostrarMensajeError('CONCEPTO DE BLOQUEO REQUERIDO');
            return;
        }
        if (this.exigeoperacioncartera && this.rqMantenimiento.coperacioncartera === undefined) {
            this.mostrarMensajeError('OPERACIÓN DE CARTERA REQUERIDA');
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.comentario)) {
            this.mostrarMensajeError('COMENTARIO REQUERIDO');
            return;
        }
        if (this.total <= 0) {
            this.mostrarMensajeError('EL MONTO DEBE SER MAYOR A CERO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.fechavencimiento = this.fechaToInteger(this.registro.fvencimiento);
        this.rqMantenimiento.monto = this.total;
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod === 'OK' && this.exigeoperacioncartera === false) {
            this.mostrarReporte = true;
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


}
