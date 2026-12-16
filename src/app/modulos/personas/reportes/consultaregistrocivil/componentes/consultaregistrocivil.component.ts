import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-consulta-registrocivil',
    templateUrl: 'consultaregistrocivil.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class ConsultaRegistroCivilComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovusuarios: LovUsuariosComponent;

    @ViewChild('consregistrocivil', { static: false })
    public jasperconsulta: JasperComponent;

    public lnivel: SelectItem[] = [{ label: '...', value: null }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CONSULTAREGISTROCIVIL', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;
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
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    public descargarReporte(): void {
        this.jasperconsulta.nombreReporteJasper = '3/consultaaregistrocivilsinerror.jasper';
        this.jasperconsulta.nombreArchivo = 'REPORTE-CONSULTA-A-REGISTRO-CIVIL';

        // Agregar parametros
        this.jasperconsulta.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasperconsulta.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasperconsulta.agregarReporte('3/consultaaregistrocivilconerror.jasper');

        this.jasperconsulta.generaReporteCore();
    }

}
