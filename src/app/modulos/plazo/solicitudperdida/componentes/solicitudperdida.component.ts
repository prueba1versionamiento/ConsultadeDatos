import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DividerModule } from 'primeng/divider';
import { JasperModule } from '../../../../util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-bloqueo',
    templateUrl: 'solicitudperdida.html',
    standalone: true,
    imports: [SharedModule, LovOperPlazoComponent, DividerModule, JasperModule]
})
export class BloqueoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('plazo', { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    public lconcepto: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaSolicitudPerdida', 'SOLICITUDPERDIDA', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.mcampos.coperacion === undefined) {
            this.mostrarMensajeError('SELECCIONE UNA OPERACIÓN PARA LA SOLICITUD');
            return;
        }

        if (this.registro.cmotivo === undefined) {
            this.mostrarMensajeError('MOTIVO DE LA SOLICITUD DEBE SER SELECCIONADO');
            return;
        }

        this.registro.pk = this.mcampos.coperacion;
        this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.registro.cusuarioapertura = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.fapertura = this.appService.dtoServicios.mradicacion.fcontable;
        super.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.crearDtoMantenimiento();
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes       
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == "OK")
            this.generarSolicitud();

    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const conConsBlq = super.crearConsulta('TplaSolicitudMotivoPerdida', 'Y', 't.nombre', null, null, {});
        conConsBlq.cantidad = 20;
        this.addConsultaCatalogos('CONSBLQ', conConsBlq, this.lconcepto, super.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    generarSolicitud() {
        this.jasper.nombreReporteJasper = '6/Solicitud_Perdida_DPF.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD PERDIDA ' + this.registro.pk;
        this.jasper.parametros.coperacion = this.registro.pk;
        this.jasper.generaReporteCore();
    }

}
