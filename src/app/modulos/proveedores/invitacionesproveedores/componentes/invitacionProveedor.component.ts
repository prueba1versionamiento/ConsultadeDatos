import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovProveedoresComponent } from '../../lov/proveedores/componentes/lov.proveedores.component';
import { ConfirmationService } from 'primeng/api';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-invitacion-proveedor',
    templateUrl: 'invitacionProveedor.html',
    template: '<app-lov-act-economica #lovActividadEconomica (eventoCliente)=fijarLovActividadNivelSeis($event)></app-lov-act-economica>',
    standalone: true,
    imports: [SharedModule, LovProveedoresComponent, LovActividadEconomicaComponent]
})
export class InvitacionProveedorComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovProveedoresComponent, { static: false })
    private lovProveedores: LovProveedoresComponent;

    @ViewChild('lovActividadEconomica', { static: false })
    public lovActEconomica: LovActividadEconomicaComponent;

    selectedItems: any[] = [];
    public actividadEconomica: any;
    msgserror: Message[];
    textasunto: string = '';
    textmensaje: string = '';

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'TtrbContribuyente', 'PROVEEDOR', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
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
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombrenatural', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'tipoidentificacdetalle', 'tipoidentificacion', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperJuridica', 'nombrecomercial', 'nombrecomercialjuridico', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=t.pk.cpersona');
        consulta.cantidad = 1000;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        mantenimiento.ins = this.selectedItems;
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (!this.estaVacio(resp.notificacionesnoenviadas)) {
            this.msgserror = [{ id: uuidv4(), severity: 'info', summary: 'LOS PROVEEDORES [' + resp.notificacionesnoenviadas + '] NO TIENEN UN CORREO ELECTRÓNICO REGISTRADO, NO HA SIDO POSIBLE ENVIARLES LA NOTIFICACIÓN CORRESPONDIENTE' }];
        }
        this.limpiarCampos();
    }

    mostrarLovProveedores(): void {
        this.lovProveedores.isValidaProveedor = false;
        this.lovProveedores.showDialog();
    }

    fijarLovProveedores(reg: any): void {
        this.mfiltrosesp = null;
        if (reg.registro !== undefined) {
            this.mfiltrosigual.pk_cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.mfiltrosesp = { 't.decisioncalificacioncdetalle = ': `'APR'` };
            this.consultar();
        }
    }

    /**Muestra lov de actividad nivel seis */
    public mostrarLovActividadNivelSeis() {
        this.limpiarMensajes();
        this.lovActEconomica.nivelActividad = 1;
        this.lovActEconomica.consultar();
        this.lovActEconomica.showDialog();
    }

    /**Retorno de lov de actividad nivel seis */
    public fijarLovActividadNivelSeis(reg: any) {
        this.mfiltrosesp = null;
        if (reg.registro !== undefined) {
            this.mcampos.cactividadnivelseis = reg.registro.pk;
            this.mcampos.nactividadnivelseis = reg.registro.nombre;
        }

        this.mfiltrosesp = {
            't.decisioncalificacioncdetalle = ': `'APR' 
            and (t.cactividadeconomica = '${this.mcampos.cactividadnivelseis}' 
            or t.actividadeconomica like '%${this.mcampos.nactividadnivelseis}%')`
        };
        this.consultar();
    }

    notificar() {
        this.confirmationService.confirm({
            message: '¿Está seguro  de enviar notificación?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                if (this.estaVacio(this.selectedItems)) {
                    this.mostrarMensajeError("DEBE CONSULTAR A LOS PROVEEDORES POR IDENTIFICACIÓN O ACTIVIDAD ECONÓMICA PARA NOTIFICAR");
                    return;
                }
                if (this.estaVacio(this.mcampos.asunto) || this.estaVacio(this.mcampos.mensajeemail)) {
                    this.mostrarMensajeError("COMPLETE LOS DATOS PARA NOTIFICAR");
                    return;
                }
                this.rqMantenimiento.notificarproveedores = true;
                this.rqMantenimiento.mensajeemail = this.mcampos.mensajeemail;
                this.rqMantenimiento.asunto = this.mcampos.asunto;
                this.grabar();
            }
        });
    }

    limpiarCampos() {
        this.selectedItems = [];
        this.mcampos.asunto = null;
        this.mcampos.mensajeemail = null;
        this.mcampos.actividadeconomica = null;
        this.mfiltrosigual.pk_cpersona = '';
        this.mcampos.npersona = '';
    }
    removerAcentoAsunto(event: Event) {
        const input = event.target as HTMLInputElement;
        this.textasunto = this.removerAcentos(input.value);
    }
    removerAcentoMensaje(event: Event) {
        const input = event.target as HTMLInputElement;
        this.textmensaje = this.removerAcentos(input.value);
    }

    removerAcentos(text: string): string {
        return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

}
