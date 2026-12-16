import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBloqueoComponent } from '../../../lov/bloqueo/componentes/lov.bloqueo.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-levantamiento',
    templateUrl: 'levantamiento.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, LovBloqueoComponent, JasperModule]
})
export class LevantamientoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(LovBloqueoComponent, { static: false })
    private lovBloqueo: LovBloqueoComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public total = 0;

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
        if (this.total <= 0) {
            this.mostrarMensajeError('EL MONTO DE LEVANTAMIENTO DEL BLOQUEO BE SER MAYOR A CERO');
            return;
        }
        if (this.total > this.mcampos.montopendiente) {
            this.mostrarMensajeError('EL MONTO DEL BLOQUOEO A LEVANTAR DEBE SER MENOR O IGUAL AL VALOR BLOQUEADO');
            return;
        }

        if (this.estaVacio(this.mcampos.comlevantamiento)) {
            this.mostrarMensajeError('COMENTARIO REQUERIDO');
            return;
        }

        this.rqMantenimiento.comlevantamiento = this.mcampos.comlevantamiento;
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.monto = this.total;
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod === 'OK') {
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
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.mostrarReporte = false;
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        this.lovOperacionVista.showDialogPersona();
        this.mostrarReporte = false;
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona
        this.mostrarLovBloqueo();
    }

    /**Muestra lov de bloqueos de operaciones a la vista. */
    mostrarLovBloqueo(): void {
        if (this.rqMantenimiento.coperacion === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UNA OPERACIÓN A LA VISTA');
            return;
        }
        this.lovBloqueo.mfiltrosigual.pk_coperacion = this.rqMantenimiento.coperacion;
        this.lovBloqueo.consultar();
        this.lovBloqueo.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovBloqueoSelec(reg: any): void {
        this.rqMantenimiento.documento = reg.registro.pk.secuencia;
        this.mcampos.montopendiente = reg.registro.montopendiente;
        this.mcampos.comentario = reg.registro.comentario;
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

    public descargarReporte(): void {

        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('SE NECESTIA CUENTA');
            return;
        }

        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('SE NECESITA EL CODIGO DE PERSONA');
            return;
        }

        if (this.estaVacio(this.mcampos.comlevantamiento)) {
            this.mostrarMensajeError('INGRESAR COMENTARIO');
            return;
        }
        this.jasper.nombreReporteJasper = '5/solicituddesbloqueofondos.jasper';
        this.jasper.nombreArchivo = 'Solicitud desbloqueo Fondos';

        // Agregar parametros
        this.jasper.parametros.concepto = this.mcampos.comlevantamiento;
        this.jasper.parametros.coperacion = this.rqMantenimiento.coperacion;
        this.jasper.parametros.cpersona = this.mcampos.cpersona;

        this.jasper.generaReporteCore();
    }

}
