import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { PrimeIcons } from "primeng/api";
import { ProcesoAgrupado, TimelineData } from "../../interfaces/seguimiento.interface";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { TimelineModule } from "primeng/timeline";

type TimelineDataFull = TimelineData & { actividades: Partial<TimelineData>[] };
@Component({
  selector: 'app-timeline',
  templateUrl: 'timeline.html',
  styleUrls: ['timeline.scss'],
  standalone: true,
  imports: [SharedModule, TimelineModule]
})
export class TimelineComponent extends BaseComponent {

  public timelinedata: TimelineDataFull[] = [];
  private proceso: ProcesoAgrupado;

  public constructor(router: Router, appService: AppService) {
    super(router, appService, 'ToActividad', 'ACTIVIDADESTIMELINE', false);
    this.componentehijo = this;
  }

  public consultarTimeline(csolicitudproceso: number, proceso: ProcesoAgrupado) {
    this.proceso = proceso;
    this.timelinedata = [];
    this.crearDtoConsulta(csolicitudproceso);
    super.consultar();
  }

  public crearDtoConsulta(csolicitudproceso: number): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk.cactividad', this.mfiltros, this.mfiltrosesp, { csolicitudproceso });
    consulta.addSubquery('ToEstadoProceso', 'descripcion', 'nestadoproceso', 'i.pk = t.cestadoproceso');
    consulta.addSubquery('ToEstadoProceso', 'color', 'estadoprocesocolor', 'i.pk = t.cestadoproceso');
    consulta.addSubquery('ToProducto', 'label', 'nproducto', 'i.pk.cproducto = t.cproducto and i.pk.cmodulo = t.cmodulo');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona in (select s.cpersona from TsegUsuarioDetalle s where s.pk.cusuario like t.cusuariogestion)');
    consulta.setCantidad(50);
    this.addConsulta(consulta);
    return consulta;
  }

  public postQuery(resp: any): void {
    if (resp.ACTIVIDADESTIMELINE && resp.ACTIVIDADESTIMELINE.length > 0) {
      const datos = resp.ACTIVIDADESTIMELINE.map(({ pk, mdatos, ...actividad }: any) => {
        let fecha = actividad.fseguimiento;
        if (fecha) {
          fecha = Number(actividad.fseguimiento);
        }

        if (actividad.cestadoproceso === 1 && (fecha === null || isNaN(fecha))) {
          fecha = Number(actividad.fingreso);
        }

        return {
          key: pk.cactividad,
          status: mdatos.nestadoproceso,
          color: mdatos.estadoprocesocolor,
          date: fecha === null || isNaN(fecha) ? "SIN FECHA DE SEGUIMIENTO" : this.fechaToStringFull(new Date(fecha)),
          icon: PrimeIcons.CREDIT_CARD,
          cusuario: actividad.cusuariogestion,
          nusuario: mdatos.npersona,
          observacion: actividad.observacion,
          npersona: this.proceso.nombre,
          nproducto: mdatos.nproducto,
          monto: actividad.monto,
          plazo: actividad.plazo,
          fallido: actividad.cresultadoproceso === 2
        }
      });
      this.handleResponse(datos);
    }
  }

  private handleResponse(datos: TimelineData[]): void {
    const diccionario: { [key: number]: TimelineData & { actividades: Partial<TimelineData>[] } } = {};

    datos.forEach(data => {
      if (diccionario[data.key]) {
        diccionario[data.key].actividades = [...diccionario[data.key].actividades, { ...data }];
      } else {
        diccionario[data.key] = {
          ...data,
          actividades: [{ ...data }]
        }
      }
    });

    this.timelinedata = Object.values(diccionario).map<TimelineDataFull>(value => ({
      ...value
    }));
  }
}