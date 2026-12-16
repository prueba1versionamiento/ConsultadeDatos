import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTransaccionesComponent } from '../../../generales/lov/transacciones/componentes/lov.transacciones.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';


@Component({
    selector: 'app-reverso',
    templateUrl: 'reverso.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, LovTransaccionesComponent, ConfirmDialogModule]
})
export class ReversoVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(LovTransaccionesComponent, { static: false })
    private lovtransacciones: LovTransaccionesComponent;

    public transaccionesPermitidosOctupus = 'TRANS_MOD_REVERSO_VISTA';

    public ctransaccionesModulosOctupus: any;

    public formureversocaja: boolean = false;


    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvisOperacionTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }


    ngAfterViewInit() {
        if (this.tran === 99) {
            this.formureversocaja = true;
        }
    }
    crearNuevo() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.mfiltros.pk_coperacion === undefined) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOVISTA';

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal desc', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);

        const mfiltrotransaccionesPermitidosOctupus = {};
        mfiltrotransaccionesPermitidosOctupus['pk.codigo'] = this.transaccionesPermitidosOctupus;
        const consultaParamCompartirEntidad = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrotransaccionesPermitidosOctupus, null);
        this.addConsultaPorAlias('TRANSACCIONESMODULOSOCTUPUS', consultaParamCompartirEntidad);

        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.formatoTransaccionesRoles(resp);
        super.postQueryEntityBean(resp);
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.requiereConsumirOctupus = false
        const resultado = this.verificarOctupus(this.registro);
        if (resultado) {
            this.rqMantenimiento.requiereConsumirOctupus = true;
        }
        this.rqMantenimiento.reverso = 'Y';
        this.rqMantenimiento.mensajereverso = this.registro.pk.mensaje;
        super.grabar();
    }

    public postCommit(resp: any) {
        if (resp.cod === 'OK') {
            const lregistrosaux = [...this.lregistros];
            lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
            this.lregistros = lregistrosaux;
        }
    }
    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltros.pk_coperacion = resp.OPERACION.coperacionvista;
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_coperacion = reg.registro.coperacion;
            this.mcampos.nmoneda = reg.registro.nmoneda;
            this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
        }
    }

    /**Muestra lov de transacciones */
    mostrarLovTransacciones(): void {
        this.lovtransacciones.showDialog(5);
    }

    /**Retorno de lov de transacciones. */
    fijarLovTransaccionesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nmodulo = reg.registro.mdatos.nmodulo;
            this.mcampos.ntransaccion = reg.registro.nombre;
            this.mfiltros.cmodulo = reg.registro.pk.cmodulo;
            this.mfiltros.ctransaccion = reg.registro.pk.ctransaccion;
        }
    }

    /**
     * Realiza un arreglo TRANSACCION-MODULO con los datos que se obtuvo de la tabla TGENPARAMETRO 
     * @param resp 
     */
    formatoTransaccionesRoles(resp: any) {
        if (resp.TRANSACCIONESMODULOSOCTUPUS != undefined || resp.TRANSACCIONESMODULOSOCTUPUS != null) {
            let texto = resp.TRANSACCIONESMODULOSOCTUPUS.texto != null ? resp.TRANSACCIONESMODULOSOCTUPUS.texto : "";
            this.ctransaccionesModulosOctupus = texto.split(';').filter(Boolean);
        }
    }

    /**
     * Arma la cadena TRANSACCION-MODULO del registro seleccionado
     * y realizar una validacion para saber si debe ingresar al servicio de octupus
     * Si por tal motivo no exista el parametro por defecto devuelve true
     * @param registro 
     * @returns boolean
     */
    public verificarOctupus(registro: any): boolean {
        if (this.ctransaccionesModulosOctupus == undefined || this.ctransaccionesModulosOctupus == null
            || this.ctransaccionesModulosOctupus.length === 0) {
            return true;
        }
        const cadenaTMReg = `${String(registro.ctransaccion)}-${String(registro.cmodulo)}`;
        return this.ctransaccionesModulosOctupus.includes(cadenaTMReg);
    }

}
