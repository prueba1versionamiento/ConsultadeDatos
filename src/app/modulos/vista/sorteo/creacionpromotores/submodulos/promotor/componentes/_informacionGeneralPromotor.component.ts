import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-informacion-general-promotor',
    templateUrl: '_informacionGeneralPromotor.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class InformacionGeneralPromotorComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('resfiscalcontrol', { static: false })
    public resfiscalcontrol: JasperComponent;

    @ViewChild('resfiscalnat', { static: false })
    public resfiscalnat: JasperComponent;

    @ViewChild('actdatosnat', { static: false })
    public actdatosnat: JasperComponent;


    @Input()
    promotor: BaseComponent;

    // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
    public mostrareditar = false;

    public mostrarDialogoReporte = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        if (this.tran === 1050) {
            this.mostrareditar = true;
        }
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {

        }
    }

    mostrarDialogoReportes() {
        this.mostrarDialogoReporte = true;
    }

    cerrarDialogoReportes() {
        this.mostrarDialogoReporte = false;
    }

    habilitacionEmail(): boolean {
        let transHabilitarEdicion: boolean = (!this.editable || (this.tran !== 1050 && this.tran !== 1051));
        return this.tran == 1050 && this.mod == 5 ? !this.editable : transHabilitarEdicion;
    }

    habilitacionCelular(): boolean {
        let transHabilitarEdicion: boolean = (!this.editable || (this.tran !== 1050 && this.tran !== 1051));
        return this.tran == 1050 && this.mod == 5 ? !this.editable : transHabilitarEdicion;
    }

}
