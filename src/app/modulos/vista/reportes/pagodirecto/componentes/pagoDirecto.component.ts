import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-pago-directo-reporte',
    templateUrl: 'pagoDirecto.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class PagoDirectoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reportepagodirecto', { static: false })
    public jasper: JasperComponent;

    @ViewChild('reportepagodirectoanexo', { static: false })
    public jasperanexo: JasperComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'REPORTEPAGODIRECTO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.mfiltros.finicio = this.fechaactual;
        this.mfiltros.ffin = this.fechaactual;
        this.mcampos.finicio = this.fechaactual;
        this.mcampos.ffin = this.fechaactual;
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


    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    public descargarReporte(): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/pagodirecto.jasper';
        //this.jasper.agregarReporte('5/depositoparacasa.jasper');
        this.jasper.nombreArchivo = 'PAGO-DIRECTO';

        //Agregar parametros
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.generaReporteCore();
    }

    public descargarReporteAnexo(): void {
        this.jasperanexo.encerar();
        this.jasperanexo.nombreReporteJasper = '5/pagodirectoanexocontable.jasper';
        //this.jasper.agregarReporte('5/depositoparacasa.jasper');
        this.jasperanexo.nombreArchivo = 'PAGO-DIRECTO-ANEXO-CONTABLE';

        //Agregar parametros
        this.jasperanexo.parametros.finicio = this.fechaToInteger(this.mcampos.finicio);
        this.jasperanexo.parametros.ffin = this.fechaToInteger(this.mcampos.ffin);
        this.jasperanexo.generaReporteCore();
    }
}
