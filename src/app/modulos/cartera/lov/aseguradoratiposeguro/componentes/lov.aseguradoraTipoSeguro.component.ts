import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SelectItem } from "primeng/api";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: "app-lov-aseguradora-tipo-seguro",
    templateUrl: "lov.aseguradoraTipoSeguro.html",
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovAseguradoraTipoSeguroComponent
    extends BaseComponent
    implements OnInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Output() eventoCliente = new EventEmitter();
    displayLov = false;

    aseguradora = ""; // para consutar solo cuentas de movimiento.

    public lmodulo: SelectItem[] = [{ label: "...", value: null }];

    constructor(router: Router, appService: AppService) {
        super(
            router,
            appService,
            "TcarTipoSegXaseguradora",
            "LOVASEGURADORATIPOSEGURO",
            false,
            true
        );
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }
    public ejecutarCons(event) {
        this.consultar();
    }
    consultar() {
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.mfiltros.pk_caseguradora = this.aseguradora;
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk.caseguradora",
            this.mfiltros,
            this.mfiltrosesp
        );
        consulta.addSubquery(
            "TcarTipoSeguro",
            "nombre",
            "tnombre",
            "t.pk.ctiposeguro = i.pk"
        );
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.movimiento = 0;
    }

    seleccionaRegistro(evento: any) {
        this.eventoCliente.emit({ registro: evento.data });
        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog(aseguradora: any) {
        this.aseguradora = aseguradora;
        this.displayLov = true;
    }
}
