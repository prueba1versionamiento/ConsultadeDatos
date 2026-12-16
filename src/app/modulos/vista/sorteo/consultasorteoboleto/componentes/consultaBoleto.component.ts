import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-consulta-sorteoboleto',
    templateUrl: 'consultaBoleto.html',
    standalone: true,
    imports: [SharedModule, JasperModule, ImprimirComponent, LovPersonasComponent]
})
export class ConsultaBoletoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('repmov', { static: false })
    public jasper: JasperComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public items: any[];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'MOVIMIENTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
    }


    // Inicia CONSULTA *********************
    consultar() {


        this.rqConsulta.CODIGOCONSULTA = 'CONSULTAPERSONASORTEOBOLETO';
        this.rqConsulta.cpersona = this.mcampos.cpersona;
        this.rqConsulta.numboleto = this.rqConsulta.numboleto;
        if (!this.mcampos.cpersona && !this.rqConsulta.numboleto) {
            this.mostrarMensajeError('INGRESE NÚMERO DE BOLETO REQUERIDO')
            return
        }
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (resp.LBOLETOS.length <= 0 || undefined) {
            this.mostrarMensajeInfo('NO TIENE BOLETOS REGISTRADOS')
            return
        }
        this.lregistros = resp.LBOLETOS;
        this.mostrarMensajeSuccess("OK")

    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.consultar();
        }
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        //this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

}
