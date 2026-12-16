import { Component, OnInit, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { ItcrCatalogoDetalle } from "../../../interfaces/tcrcatalogodetalle.interface";
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-lov-catalogodetalle',
  templateUrl: 'lov.catalogodetalle.html',
  standalone: true,
  imports: [SharedModule, AutofocusDirective]
})
export class LovCatalogoDetalleComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @Output() eventoCliente = new EventEmitter<ItcrCatalogoDetalle>();
  displayLov: boolean = false;

  //Va a tener un JSON, la estructura de Json va a tener un clave, condicion y valor. {clave: "ccatalogo", condicion: "=", valor: "1"} 
  filtrossql: any[] = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcrCatalogoDetalle', 'LOVCATALOGODETALLE', false, false);
  }

  ngOnInit() {
    this.formFiltrosBase = this.formFiltros;
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit() {
  }

  private agregarFiltrosConsultaSql() {
    let sql = "";
    this.filtrossql.forEach(filtro => {
      sql += " and " + filtro["clave"] + filtro["condicion"] + filtro["valor"];
    });

    return sql;
  }

  //El parametro debe estar en el siguiente formato {clave: "ccatalogo", condicion: "=", valor: "1"}
  public agregarFiltro(condicion: any) {
    this.filtrossql.push(condicion);
  }

  public crearDtoConsulta() {
    let script: string = 'Select t from TcrCatalogoDetalle t where t.estado = 1';
    let cantFiltros = Object.keys(this.mfiltros).length;


    let isFiltro: boolean = cantFiltros > 0 ? true : false;
    let arrFiltros: any[] = Object.entries(this.mfiltros);

    if (isFiltro) {
      script = script + ` and`;
      for (let index = 0; index < arrFiltros.length; index++) {
        const valor: any[] = arrFiltros[index];

        if (valor[0].includes('pk_')) {
          let parametro: any[] = valor[0].slice(3);
          switch (typeof valor[1]) {
            case "number":

              script += ` t.pk.${parametro} = ${valor[1]}`
              break;

            case "string":
              script += ` t.pk.${parametro} like '%${valor[1]}%'`
              break;
          }
        } else {
          switch (typeof valor[1]) {
            case "number":
              script += ` t.${valor[0]} = ${valor[1]}`
              break;

            case "string":
              script += ` t.${valor[0]} like '%${valor[1]}%'`
              break;
          }
        }

      }

    }
    this.rqConsulta.consulta = {
      LOVCATALOGODETALLE: {
        'lista': true,
        'query': script + this.agregarFiltrosConsultaSql()
      }
    };
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTACFDBATCH';

  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
    this.mfiltros = [];
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  seleccionaRegistro(evento: any) {
    const data: ItcrCatalogoDetalle = evento.data;

    this.eventoCliente.emit(data);
    // para oculatar el dialogo.
    this.displayLov = false;
  }

  showDialog() {
    this.displayLov = true;
  }

}