import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
	selector: 'app-lov-cxc-cheques',
	templateUrl: 'lov.cxccheques.html',
	standalone: true,
	imports: [SharedModule]
})
export class LovCxCChequesComponent extends BaseComponent implements OnInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@Output() eventoCheque = new EventEmitter();
	displayLov = false;

	public lclase: SelectItem[] = [{ label: '...', value: null }];

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'TcajLocalesCxc', 'LOVCXCCHEQUE', false, true);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.initLov(this.formFiltros);
		// En los lov va 0 para no grabar log de transaccion.
		this.rqConsulta.grabarlog = '0';
	}

	consultar() {
		this.rqConsulta.CODIGOCONSULTA = 'DATOSCXCCHEQUESDEVUELTOS';
		this.crearDtoConsulta();
		super.consultar();
	}

	public crearDtoConsulta(): Consulta {
		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cuentaduenacheque, t.numerocheque', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
		// consulta.addSubquery('TcajBanco', 'nombre', 'nbanco', 'i.pk = t.rutatransito');

		consulta.setCantidad(50);
		this.addConsulta(consulta);
		return consulta;
	}

	public postQuery(resp: any) {
		this.lregistros = resp.DATOSCXCCHEQUE;
		super.postQueryEntityBean(resp);
	}

	seleccionaRegistro(evento: any) {
		this.eventoCheque.emit({ registro: evento.data });
		// para oculatar el dialogo.
		this.displayLov = false;
	}

	showDialog() {
		this.displayLov = true;
	}

}
