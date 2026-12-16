import { Component, OnInit, ViewChild, AfterViewInit } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { SelectItem } from "primeng/api";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { JasperComponent } from "../../../../../util/componentes/jasper/componentes/jasper.component";
import { LovOperacionTesoreriaComponent } from "../../../lov/operacion/componentes/lov.operacionTesoreria.component";
import { DocsTbpmTramitesComponent } from "@cima/modulos/documentos/util/docstbpmtramites/componentes/docsTbpmTramites.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';



@Component({
    selector: "app-apertura-inversion",
    templateUrl: "aperturaInversion.html",
    standalone: true,
    imports: [SharedModule, JasperModule, LovOperacionTesoreriaComponent, DocsTbpmTramitesComponent],
})
export class AperturaInversionComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("porfecha", { static: false })
    public jasperporfecha: JasperComponent;

    @ViewChild("porrangofechas", { static: false })
    public jasperporrangofechas: JasperComponent;

    @ViewChild(LovOperacionTesoreriaComponent, { static: false })
    lovOperacionTesoreria: LovOperacionTesoreriaComponent;

    @ViewChild(DocsTbpmTramitesComponent, { static: false })
    docsTbpmTramitesComponent: DocsTbpmTramitesComponent;

    public lnivel: SelectItem[] = [{ label: "...", value: null }];

    public maxDateValue = null;

    public fcontable = null;

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "Abstract",
            "SALDOSPORCODIGOCONTABLE",
            false,
            false
        );
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.fcontable = this.integerToDate(
            Number(this.appService.dtoServicios.mradicacion.fcontable)
        );
        let fayer = this.integerToDate(
            Number(this.appService.dtoServicios.mradicacion.fcontable)
        );
        fayer.setDate(fayer.getDate() - 1);
        this.maxDateValue = fayer;

        this.lovOperacionTesoreria.busquedaPorCliente = false;
    }

    ngAfterViewInit() {
        if (!this.estaVacio(this.lovOperacionTesoreria)) {
            this.lovOperacionTesoreria.tran = this.tran;
            this.lovOperacionTesoreria.busquedaPorCliente = false;
        }
    }

    crearNuevo() { }

    actualizar() { }

    eliminar() { }

    cancelar() { }

    // Inicia CONSULTA *********************
    consultar() { }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void { }

    public postCommit(resp: any) { }

    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        // this.mfiltrosigual.pk = resp.OPERACION[0].coperacion;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.mcampos.csolicitud = resp.TTESOPERACION[0].csolicitud;
        this.consultar();

        if (this.tran === 601) {
            this.mcampos.mostrardocs = null;
            setTimeout(() => {
                this.mcampos.mostrardocs = true;
                setTimeout(() => {
                    this.docsTbpmTramitesComponent.crearreporte = false;
                    this.docsTbpmTramitesComponent.csolicitud = resp.TTESOPERACION[0].csolicitud;
                    this.docsTbpmTramitesComponent.docdigital = resp.TTESOPERACION[0].firmadigital;
                    this.docsTbpmTramitesComponent.consultar();
                }, 100);
            }, 50)
        }
    }

    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltrosigual.pk = reg.registro.coperacion;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.csolicitud = reg.registro.csolicitud;

        this.consultar();

        if (this.tran === 601) {
            this.mcampos.mostrardocs = null;
            setTimeout(() => {
                this.mcampos.mostrardocs = true;
                setTimeout(() => {
                    this.docsTbpmTramitesComponent.crearreporte = false;
                    this.docsTbpmTramitesComponent.csolicitud = reg.registro.csolicitud;
                    this.docsTbpmTramitesComponent.docdigital = reg.registro.firmadigital;
                    this.docsTbpmTramitesComponent.consultar();
                }, 100);
            }, 50)
        }
    }

    public ejecutarCargaReporte(parametrosreporte: any = {}, tdoctiporegistro: number, creporte: string, rutas: any) {
        this.docsTbpmTramitesComponent.ejecutarMantenimientoReporte(parametrosreporte, tdoctiporegistro, creporte, rutas);
    }

    public descargarReporteApertura(tdoctiporegistro: any): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            return this.mostrarMensajeError("FALTA EL VALOR DEL NUMERO DE INVERSION");
        }

        let parametrosreporte: any = {}
        parametrosreporte.cdocumentoparam = tdoctiporegistro.mdatos.cdocumentoparam;
        parametrosreporte.nombreArchivo = "APERTURA_INVERSION_" + this.mcampos.coperacion;
        parametrosreporte.coperacion = this.mcampos.coperacion;
        let creporte = '11/aperturaInversion.jasper';

        this.ejecutarCargaReporte(parametrosreporte, tdoctiporegistro, creporte, {});
    }



    public cargarparametrosdescarga(tdoctiporegistro: any) {
        //CARGAR DATOS PRINCIPALES PARA EL COMPONENTE
        this.docsTbpmTramitesComponent.coperacion = this.mcampos.coperacion;
        switch (tdoctiporegistro.mdatos.cdocumentoparam) {
            case 1:
                this.descargarReporteApertura(tdoctiporegistro);
                break;
            default:
                let mensaje = `MÉTODO PARA DESCARGAR: ${tdoctiporegistro.mdatos.ntipodocumento} NO DEFINIDO`
                this.mostrarMensajeError(mensaje);
                break;
        }
    }



    public descargarReportePorRangoFecha(): void {
        if (this.estaVacio(this.mcampos.finicio)) {
            return this.mostrarMensajeError(
                "FALTA INGRESAR LA FECHA DE INICIO"
            );
        }

        if (this.estaVacio(this.mcampos.ffin)) {
            return this.mostrarMensajeError("FALTA INGRESAR LA FECHA DE FIN");
        }
        this.jasperporrangofechas.nombreReporteJasper =
            "11/inversionesaperturadas.jasper";
        this.jasperporrangofechas.nombreArchivo = "INVERSIONES_APERTURADAS";

        // Agregar parametros
        this.jasperporrangofechas.parametros.finicio = this.fechaToInteger(
            this.mcampos.finicio
        );
        this.jasperporrangofechas.parametros.ffin = this.fechaToInteger(
            this.mcampos.ffin
        );

        this.jasperporrangofechas.generaReporteCore();
    }
}
