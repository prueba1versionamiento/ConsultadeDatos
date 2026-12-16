import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ComprobanteErroresComponent } from './_comprobanteErrores.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { CompElectronicoComponent } from './_compElectronico.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-comp-electronico-proc',
    template: `<app-jasper #reporteride [componente]="componentehijo" [mostrarexcel]="false" [mostrarpdf]="false"></app-jasper>`,
    standalone: true,
    imports: [JasperModule]
})
export class CompElectronicoProcesadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(ComprobanteErroresComponent, { static: true })
    comprobanteErrores: ComprobanteErroresComponent;

    @Input()
    compelectronicos: CompElectronicoComponent;

    @ViewChild('reporteride', { static: false })
    public reporteride: JasperComponent;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TtrbComprobanteProcesado', 'TTRBCOMPROBANTEPROCESADO', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        this.llamarnuevo = false;
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        //
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        if (this.estaVacio(this.mcampos.cfacturacompra)) {
            this.mostrarMensajeError('CODIGO DE COMPROBANTE REQUERIDO');
            return;
        }
        if (this.estaVacio(this.mfiltrosesp.pk)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.ccompania and i.pk.csucursal = t.csucursal');
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.estadosriccat and i.pk.cdetalle = t.estadosricdet');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }


    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        //
    }

    public postCommit(resp: any, dtoext = null) {
        //
    }

    descargarRide(reg): void {
        let rqConsulta: any = new Object();
        rqConsulta.mdatos = {};
        rqConsulta.CODIGOCONSULTA = 'GENERARIDE';
        rqConsulta.ccomprobante = reg.pk;

        this.reporteride.nombreArchivo = reg.mdatos.ntipocomprobante + '-' + reg.claveacceso;
        this.reporteride.generaReporteCoreConsulta(rqConsulta);
    }
}
