import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConsultaTthuNaturalComponent } from './_consultatthunatural.component';
import { ConozcaEmpleadoComponent } from '../../ingreso/componentes/conozcaEmpleado.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-variacion-patrimonial',
    template: `<app-conozca-empleado></app-conozca-empleado>
    <app-consulta-tthunatural></app-consulta-tthunatural>`,
    standalone: true,
    imports: [SharedModule, JasperModule, ConozcaEmpleadoComponent, ConsultaTthuNaturalComponent],
})
export class IngresoEmpleadoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(ConsultaTthuNaturalComponent, { static: true })
    consultaTthuNaturalComponent: ConsultaTthuNaturalComponent;

    @ViewChild(ConozcaEmpleadoComponent, { static: true })
    conozcaEmpleadoComponent: ConozcaEmpleadoComponent;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'ACTEMPLEADO', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const conPersonaNatural = this.consultaTthuNaturalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.consultaTthuNaturalComponent.alias, conPersonaNatural);
    }

    public fijarFiltrosConsulta() {
        this.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.mcampos.npersona = this.appService.dtoServicios.mradicacion['np'];
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod !== 'OK') {
            return;
        }

        if (resp.TTHUNATURAL === undefined || resp.TTHUNATURAL.length === 0) {
            this.conozcaEmpleadoComponent.accionGrabar = false;
            this.mostrarMensajeError('Para actualizar su información, por favor, solicita al departamento de Talento Humano que ingrese sus datos.');
            return;
        }

        if (resp.TTHUNATURAL.length > 1) {
            this.conozcaEmpleadoComponent.mcampos.cconpersona = resp.TTHUNATURAL[resp.TTHUNATURAL.length - 1].pk.cconpersona;
            this.conozcaEmpleadoComponent.mcampos.anio = resp.TTHUNATURAL[resp.TTHUNATURAL.length - 1].pk.anio;
            this.conozcaEmpleadoComponent.anioRegistro = resp.TTHUNATURAL[resp.TTHUNATURAL.length - 1].pk.anio;
        } else {
            this.conozcaEmpleadoComponent.mcampos.cconpersona = resp.TTHUNATURAL[0].pk.cconpersona
            this.conozcaEmpleadoComponent.mcampos.anio = resp.TTHUNATURAL[0].pk.anio;
            this.conozcaEmpleadoComponent.anioRegistro = resp.TTHUNATURAL[0].pk.anio;
        }

        this.conozcaEmpleadoComponent.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.conozcaEmpleadoComponent.mcampos.npersona = this.appService.dtoServicios.mradicacion['np'];

        setTimeout(() => {
            this.conozcaEmpleadoComponent.accionGrabar = true;
            this.conozcaEmpleadoComponent.consultarEmpleado();
        }, 500)
    }
}
