import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-notificacionmanual',
    templateUrl: 'notificacionManual.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class NotificacionManualComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('jasper', { static: false })
    public jasper: JasperComponent;

    public lgestioncob: SelectItem[] = [{ label: '...', value: null }];

    public tipogestionccatalogo = 230;

    public minDateValue = null;
    public maxDateValue = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'NOTIFICACION', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        let fInicio = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
        fInicio.setDate(fInicio.getDate() - 6);
        this.minDateValue = fInicio;

        let fFin = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
        fFin.setDate(fFin.getDate());
        this.maxDateValue = fFin;

        this.consultarCatalogos();
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod == 'OK') {
        }
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (!(this.mfiltros.finicio && this.tipogestionccatalogo && this.mcampos.tipogestioncdetalle)) {
            this.mostrarMensajeError("Valores requeridos");
            return;
        }
        this.rqMantenimiento.fenvioprogramado = this.fechaToInteger(this.mfiltros.finicio);
        this.rqMantenimiento.tipogestionccatalogo = this.tipogestionccatalogo;
        this.rqMantenimiento.tipogestioncdetalle = this.mcampos.tipogestioncdetalle;
        this.rqMantenimiento.ctarea = 0;
        this.rqMantenimiento.validarcron = 0;
        super.grabar();
    }

    public postCommit(resp: any) {
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const mfiltroparametros = {};
        mfiltroparametros['pk.ccatalogo'] = this.tipogestionccatalogo;
        const consultagestioncob = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroparametros, null);
        consultagestioncob.cantidad = 50;
        this.addConsultaCatalogos('GESTIONCOB', consultagestioncob, this.lgestioncob, this.llenarGestionCob, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarGestionCob(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        for (let elemento of pListaResp) {
            console.log(elemento.pk.cdetalle + ' - ' + elemento.nombre);
            componente.lgestioncob.push({ label: elemento.nombre, value: elemento.pk.cdetalle });
        }
    }

    public descargarReporte(): void {
        if (!(this.mfiltros.finicio && this.tipogestionccatalogo && this.mcampos.tipogestioncdetalle)) {
            this.mostrarMensajeError("Valores requeridos");
            return;
        }

        this.jasper.nombreReporteJasper = '7/cartera_notificaciones.jasper';
        this.jasper.nombreArchivo = 'NOTIFICACION_CARTERA';

        this.jasper.parametros.finiciopro = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffinpro = this.fechaToInteger(this.mfiltros.finicio);

        this.jasper.parametros.finicio = 0;
        this.jasper.parametros.ffin = 0;

        this.jasper.parametros.tipogestioncatalogo = this.tipogestionccatalogo;
        this.jasper.parametros.tipogestiocdetalle = this.mcampos.tipogestioncdetalle;

        this.jasper.parametros.coperacion = '0';
        this.jasper.parametros.cpersona = '0';

        this.jasper.generaReporteCore();
    }
}
